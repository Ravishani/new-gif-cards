
'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  X,
  CreditCard,
  Wallet,
  Gift,
  Coins,
  Smartphone,
  ShieldCheck,
  Lock,
  LoaderCircle,
  ShoppingBag,
  UserRound,
  Mail,
  MessageSquare,
  ChevronRight,
  PackageCheck,
  Tag,
  Sparkles,
  ShoppingCart,
  AlertCircle,
} from 'lucide-react';

import AuthModal from '../components/AuthModal';

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

const CREATE_ORDER_URL = `${API_URL}/api/orders/create`;
const VERIFY_PAYMENT_URL = `${API_URL}/api/orders/verify-payment`;

const getToken = () => {
  if (typeof window === 'undefined') return null;

  return (
    localStorage.getItem('token') ||
    localStorage.getItem('tranzift_token')
  );
};

const getUser = () => {
  if (typeof window === 'undefined') return null;

  try {
    return JSON.parse(
      localStorage.getItem('user') ||
      localStorage.getItem('tranzift_user') ||
      'null'
    );
  } catch {
    return null;
  }
};

const getHeaders = (token) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`,
});

const normalizePurchaseType = (type) => {
  const value = String(type || 'personal').toLowerCase().trim();

  return ['gift', 'for-gift'].includes(value) ? 'gift' : 'personal';
};

const normalizeItem = (item = {}, index = 0) => {
  const product =
    item.product && typeof item.product === 'object'
      ? item.product
      : {};

  const amount = Number(
    item.amount ?? item.price ?? item.denomination ?? 0
  );

  const quantity = Math.max(1, Number(item.quantity || 1));

  return {
    id: String(
      item._id ||
      item.id ||
      `${product._id || item.product_id || item.sku || index}-${amount}-${index}`
    ),
    product_id:
      product._id ||
      item.product_id ||
      (typeof item.product === 'string' ? item.product : null),
    product_name:
      item.product_name ||
      item.name ||
      product.name ||
      'Gift Card',
    product_image:
      item.product_image ||
      item.image ||
      product.images?.[0]?.url ||
      product.images?.[0] ||
      product.brand_logo ||
      '',
    amount,
    price: amount,
    denomination: String(item.denomination || amount),
    quantity,
    currency:
      item.currency_symbol ||
      item.currency ||
      product.currency_symbol ||
      '₹',
    currency_code:
      item.currency_code ||
      product.currency_code ||
      'INR',
    purchase_type: normalizePurchaseType(item.purchase_type),
    gift_details: item.gift_details || null,
  };
};

const formatPrice = (value, symbol = '₹') => {
  return `${symbol}${Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(true));
      existingScript.addEventListener('error', () => resolve(false));
      return;
    }

    const script = document.createElement('script');

    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

const normalizePaymentMethod = (method) => {
  const value = String(method || '').toLowerCase().trim();

  if (value === 'upi') return 'upi';

  if (
    value === 'debit card' ||
    value === 'credit card' ||
    value === 'card'
  ) {
    return 'card';
  }

  if (value === 'net banking' || value === 'netbanking') {
    return 'netbanking';
  }

  if (value === 'wallet') return 'wallet';

  return 'upi';
};

export default function CheckoutPage() {
  const [isMounted, setIsMounted] = useState(false);

  const [checkoutMode, setCheckoutMode] = useState('cart');

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const [checkoutItems, setCheckoutItems] = useState([]);
  const [checkoutLoading, setCheckoutLoading] = useState(true);
  const [cartError, setCartError] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);

  const [selectedOffer, setSelectedOffer] = useState(null);
  const [promoCode, setPromoCode] = useState('');
  const [promoMessage, setPromoMessage] = useState('');
  const [promoError, setPromoError] = useState(false);

  const [useCoins, setUseCoins] = useState(false);
  const [coinBalance] = useState(0);
  const [coinRedeemable] = useState(0);

  const [loading, setLoading] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  const offers = [
    {
      code: 'WOOHOO',
      title: 'UPI Payment Offer',
      description: 'Get 4% instant discount',
      method: 'UPI',
      discount: 4,
    },
    {
      code: 'WOOHOODC',
      title: 'Debit Card Offer',
      description: 'Get 3% instant discount',
      method: 'Debit Card',
      discount: 3,
    },
  ];

  const paymentMethods = [
    {
      name: 'UPI',
      icon: Smartphone,
      description: 'Google Pay, PhonePe, Paytm',
    },
    {
      name: 'Debit Card',
      icon: CreditCard,
      description: 'All major debit cards',
    },
    {
      name: 'Credit Card',
      icon: CreditCard,
      description: 'All major credit cards',
    },
    {
      name: 'Net Banking',
      icon: Wallet,
      description: 'All major banks',
    },
  ];

  const loadCart = useCallback(async () => {
    const token = getToken();

    if (!token) {
      setCheckoutItems([]);
      setCheckoutLoading(false);
      return;
    }

    setCheckoutLoading(true);
    setCartError('');

    try {
      const response = await fetch(`${API_URL}/api/cart`, {
        method: 'GET',
        headers: getHeaders(token),
        cache: 'no-store',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Unable to load your cart.');
      }

      const cartItems = result.data?.items || result.items || [];

      setCheckoutItems(
        Array.isArray(cartItems)
          ? cartItems.map((item, index) => normalizeItem(item, index))
          : []
      );
    } catch (error) {
      console.error('Checkout cart error:', error);
      setCartError(error.message || 'Unable to load cart.');
      setCheckoutItems([]);
    } finally {
      setCheckoutLoading(false);
    }
  }, []);

  const loadSingleProduct = useCallback(async () => {
    const params = new URLSearchParams(window.location.search);

    const productId = params.get('productId');
    const quantity = Math.max(1, Number(params.get('qty') || 1));
    const requestedAmount = Number(params.get('amount') || 0);

    if (!productId) {
      setCartError('Product information is missing from checkout.');
      setCheckoutItems([]);
      setCheckoutLoading(false);
      return;
    }

    setCheckoutLoading(true);
    setCartError('');

    try {
      const response = await fetch(
        `${API_URL}/api/products/${encodeURIComponent(productId)}`,
        {
          method: 'GET',
          cache: 'no-store',
        }
      );

      const result = await response.json();

      if (!response.ok || result.status === false) {
        throw new Error(
          result.message || 'Unable to load product details.'
        );
      }

      const product = result.data || result.product || result;

      const productIdFromResponse =
        product._id || product.id || productId;

      const amount =
        requestedAmount > 0
          ? requestedAmount
          : Number(
              product.price ||
              product.selling_price ||
              product.amount ||
              0
            );

      if (!amount || amount <= 0) {
        throw new Error('Product price is not available.');
      }

      const productImage =
        product.images?.[0]?.url ||
        product.images?.[0] ||
        product.image ||
        product.product_image ||
        product.brand_logo ||
        '';

      const singleItem = normalizeItem({
        id: productIdFromResponse,
        product_id: productIdFromResponse,
        product_name:
          product.name ||
          product.title ||
          product.product_name ||
          'Gift Card',
        product_image: productImage,
        amount,
        price: amount,
        denomination: String(amount),
        quantity,
        currency_symbol:
          product.currency_symbol ||
          product.currencySymbol ||
          '₹',
        currency_code:
          product.currency_code ||
          product.currency ||
          'INR',
        purchase_type: 'personal',
        gift_details: null,
      });

      setCheckoutItems([singleItem]);
    } catch (error) {
      console.error('Single product checkout error:', error);
      setCartError(
        error.message || 'Unable to load product details.'
      );
      setCheckoutItems([]);
    } finally {
      setCheckoutLoading(false);
    }
  }, []);

  const loadCheckoutData = useCallback(
    async (mode) => {
      if (mode === 'single') {
        await loadSingleProduct();
      } else {
        await loadCart();
      }
    },
    [loadSingleProduct, loadCart]
  );

  useEffect(() => {
    setIsMounted(true);

    const params = new URLSearchParams(window.location.search);
    const mode = params.get('type') === 'single' ? 'single' : 'cart';

    setCheckoutMode(mode);

    const token = getToken();
    const user = getUser();

    const role = String(
      user?.originalRole || user?.role || ''
    ).toLowerCase().trim();

    const validRole =
      !role || ['user', 'customer'].includes(role);

    const validUser = Boolean(
      token &&
      user &&
      (user._id || user.id) &&
      validRole
    );

    setIsAuthenticated(validUser);
    setAuthChecking(false);

    if (validUser) {
      loadCheckoutData(mode);
    } else {
      setCheckoutLoading(false);
      setIsAuthOpen(true);
    }

    const handleCartUpdate = () => {
      if (getToken()) {
        loadCheckoutData(mode);
      }
    };

    window.addEventListener('cartUpdated', handleCartUpdate);
    window.addEventListener('authChanged', handleCartUpdate);

    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
      window.removeEventListener('authChanged', handleCartUpdate);
    };
  }, [loadCheckoutData]);

  const handleAuthSuccess = async (data = {}) => {
    const token =
      data.token ||
      data.access_token ||
      getToken();

    const user = data.user || getUser();

    if (!token || !user) {
      alert('Login information is incomplete.');
      return;
    }

    const role = String(
      user.originalRole || user.role || ''
    ).toLowerCase().trim();

    if (role && !['user', 'customer'].includes(role)) {
      alert('Please login with a customer account.');
      return;
    }

    localStorage.setItem('token', token);
    localStorage.setItem('tranzift_token', token);

    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('tranzift_user', JSON.stringify(user));

    setIsAuthenticated(true);
    setIsAuthOpen(false);

    await loadCheckoutData(checkoutMode);

    window.dispatchEvent(new Event('authChanged'));
  };

  const subtotal = useMemo(() => {
    return checkoutItems.reduce(
      (total, item) =>
        total +
        Number(item.amount) * Number(item.quantity),
      0
    );
  }, [checkoutItems]);

  const totalQuantity = useMemo(() => {
    return checkoutItems.reduce(
      (total, item) =>
        total + Number(item.quantity || 1),
      0
    );
  }, [checkoutItems]);

  const currencySymbol = checkoutItems[0]?.currency || '₹';

  const activeOffer = offers.find(
    (offer) => offer.code === selectedOffer
  );

  const offerApplicable =
    activeOffer?.method === paymentMethod;

  const discount = offerApplicable
    ? (subtotal * activeOffer.discount) / 100
    : 0;

  const coinDiscount = useCoins
    ? Math.min(
        coinBalance,
        coinRedeemable,
        Math.max(0, subtotal - discount)
      )
    : 0;

  const payableAmount = Math.max(
    0,
    subtotal - discount - coinDiscount
  );

  const applyOffer = (offer) => {
    setSelectedOffer(offer.code);
    setPromoCode(offer.code);
    setPromoError(false);

    setPromoMessage(
      offer.method === paymentMethod
        ? 'Offer applied successfully.'
        : `Select ${offer.method} to activate this offer.`
    );
  };

  const removeOffer = () => {
    setSelectedOffer(null);
    setPromoCode('');
    setPromoMessage('');
    setPromoError(false);
  };

  const handlePromoCode = () => {
    if (!promoCode.trim()) {
      setPromoError(true);
      setPromoMessage('Please enter a promo code.');
      return;
    }

    const found = offers.find(
      (offer) =>
        offer.code.toLowerCase() ===
        promoCode.trim().toLowerCase()
    );

    if (found) {
      applyOffer(found);
    } else {
      setSelectedOffer(null);
      setPromoError(true);
      setPromoMessage('Invalid promo code.');
    }
  };

  const verifyPayment = async (paymentResponse, orderData, token) => {
    const response = await fetch(VERIFY_PAYMENT_URL, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify({
        order_id: orderData.order_id,
        razorpay_order_id:
          paymentResponse.razorpay_order_id,
        razorpay_payment_id:
          paymentResponse.razorpay_payment_id,
        razorpay_signature:
          paymentResponse.razorpay_signature,
      }),
    });

    const result = await response.json();

    if (!response.ok || result.status === false) {
      throw new Error(
        result.message || 'Payment verification failed.'
      );
    }

    return result;
  };

  const handlePayment = async () => {
    if (loading) return;

    setPaymentError('');

    const token = getToken();
    const user = getUser();

    if (!token || (!user?._id && !user?.id)) {
      setIsAuthenticated(false);
      setIsAuthOpen(true);
      return;
    }

    if (!checkoutItems.length) {
      alert('Your cart is empty.');
      return;
    }

    if (payableAmount <= 0) {
      alert('Invalid payable amount.');
      return;
    }

    const invalidGift = checkoutItems.some(
      (item) =>
        item.purchase_type === 'gift' &&
        !item.gift_details?.email
    );

    if (invalidGift) {
      alert(
        'Please add recipient email for all gift purchases.'
      );
      return;
    }

    setLoading(true);

    try {
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded || !window.Razorpay) {
        throw new Error(
          'Unable to load payment gateway. Please try again.'
        );
      }

      const paymentData = {
        checkout_type: checkoutMode,

        items: checkoutItems.map((item) => ({
          product_id: item.product_id,
          product_name: item.product_name,
          amount: Number(item.amount),
          price: Number(item.amount),
          denomination: item.denomination,
          quantity: Number(item.quantity),
          currency: item.currency,
          currency_code: item.currency_code,
          purchase_type: item.purchase_type,
          gift_details:
            item.purchase_type === 'gift'
              ? item.gift_details
              : null,
        })),

        payment_method: normalizePaymentMethod(paymentMethod),

        coupon_code: offerApplicable
          ? selectedOffer
          : null,

        coins_used: coinDiscount,

        currency: checkoutItems[0]?.currency_code || 'INR',
      };

      const createResponse = await fetch(CREATE_ORDER_URL, {
        method: 'POST',
        headers: getHeaders(token),
        body: JSON.stringify(paymentData),
      });

      const createResult = await createResponse.json();

      if (!createResponse.ok || createResult.status === false) {
        throw new Error(
          createResult.message || 'Unable to create order.'
        );
      }

      const orderData =
        createResult.data?.order ||
        createResult.data ||
        createResult.order ||
        createResult;

      const razorpayData =
        createResult.data?.razorpay ||
        createResult.razorpay ||
        orderData.razorpay ||
        {};

      const razorpayKey =
        razorpayData.key_id ||
        razorpayData.key ||
        createResult.key_id ||
        createResult.key;

      const razorpayOrderId =
        razorpayData.razorpay_order_id ||
        razorpayData.order_id ||
        orderData.razorpay_order_id;

      const razorpayAmount =
        razorpayData.amount ??
        orderData.razorpay_amount;

      const razorpayCurrency =
        razorpayData.currency ||
        orderData.razorpay_currency ||
        'INR';

      if (
        !razorpayKey ||
        !razorpayOrderId ||
        !razorpayAmount
      ) {
        throw new Error(
          'Invalid payment gateway response from server.'
        );
      }

      const options = {
        key: razorpayKey,
        amount: Number(razorpayAmount),
        currency: razorpayCurrency,
        name: 'Tranzift',
        description: 'Gift Card Purchase',
        order_id: razorpayOrderId,

        prefill: {
          name:
            user.name ||
            user.full_name ||
            '',
          email:
            user.email ||
            '',
          contact:
            user.phone ||
            user.mobile ||
            '',
        },

        notes: {
          order_id:
            orderData.order_id ||
            '',
        },

        theme: {
          color: '#51232D',
        },

        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },

        handler: async (paymentResponse) => {
          try {
            setPaymentError('');

            const verificationResult = await verifyPayment(
              paymentResponse,
              orderData,
              token
            );

            const verifiedOrder =
              verificationResult.data?.order ||
              verificationResult.data ||
              verificationResult.order ||
              {};

            const finalOrderId =
              verifiedOrder.order_id ||
              orderData.order_id;

            if (checkoutMode === 'cart') {
              try {
                await fetch(`${API_URL}/api/cart/clear`, {
                  method: 'DELETE',
                  headers: getHeaders(token),
                });
              } catch (error) {
                console.error('Cart clearing error:', error);
              }
            }

            window.location.href =
              `/order-success?orderId=${encodeURIComponent(
                finalOrderId || ''
              )}`;
          } catch (error) {
            console.error('Payment verification error:', error);

            setPaymentError(
              error.message ||
              'Payment verification failed. Please contact support.'
            );

            setLoading(false);
          }
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on('payment.failed', (response) => {
        console.error('Razorpay payment failed:', response);

        const message =
          response.error?.description ||
          'Payment failed. Please try again.';

        setPaymentError(message);
        setLoading(false);
      });

      razorpay.open();
    } catch (error) {
      console.error('Payment error:', error);

      setPaymentError(
        error.message || 'Unable to process payment.'
      );

      setLoading(false);
    }
  };

  if (!isMounted || authChecking || checkoutLoading) {
    return (
      <main className="min-h-screen bg-[#F8F5EF] flex items-center justify-center font-['Montserrat']">
        <div className="flex flex-col items-center gap-3 text-[#51232D]">
          <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center">
            <LoaderCircle size={20} className="animate-spin" />
          </div>
          <p className="text-xs font-semibold">
            Loading your checkout...
          </p>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-[#F8F5EF] flex items-center justify-center px-4 font-['Montserrat']">
        <div className="w-full max-w-sm bg-white border border-[#E9E0D7] rounded-xl p-6 text-center shadow-sm">
          <div className="w-14 h-14 mx-auto rounded-xl bg-[#51232D]/10 flex items-center justify-center text-[#51232D]">
            <Lock size={22} />
          </div>

          <h2 className="text-xl font-bold text-[#292326] mt-4 font-['Cormorant_Garamond']">
            Login Required
          </h2>

          <p className="text-xs text-gray-500 mt-2 leading-5">
            Login to your account to view your cart and continue checkout.
          </p>

          <button
            onClick={() => setIsAuthOpen(true)}
            className="w-full mt-5 bg-[#51232D] hover:bg-[#3E1922] text-white rounded-lg py-2.5 text-xs font-semibold transition"
          >
            Login to Continue
          </button>

          <button
            onClick={() => window.history.back()}
            className="mt-3 text-xs text-gray-500 hover:text-[#51232D]"
          >
            Go Back
          </button>
        </div>

        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          mode="login"
          onAuthSuccess={handleAuthSuccess}
        />
      </main>
    );
  }

  if (cartError && !checkoutItems.length) {
    return (
      <main className="min-h-screen bg-[#F8F5EF] flex items-center justify-center px-4 font-['Montserrat']">
        <div className="max-w-md w-full bg-white border border-[#E9E0D7] rounded-xl p-6 text-center">
          <ShoppingBag size={30} className="mx-auto text-[#51232D]" />

          <h2 className="text-lg font-bold mt-4 font-['Cormorant_Garamond']">
            {checkoutMode === 'single'
              ? 'Unable to load product'
              : 'Unable to load cart'}
          </h2>

          <p className="text-xs text-gray-500 mt-2">
            {cartError}
          </p>

          <button
            onClick={() => loadCheckoutData(checkoutMode)}
            className="mt-5 bg-[#51232D] text-white rounded-lg px-5 py-2.5 text-xs font-semibold"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  if (!checkoutItems.length) {
    return (
      <main className="min-h-screen bg-[#F8F5EF] flex items-center justify-center px-4 font-['Montserrat']">
        <div className="w-full max-w-md rounded-xl border border-[#E9E0D7] bg-white p-7 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-[#51232D]/10 text-[#51232D]">
            <ShoppingCart size={24} />
          </div>

          <h2 className="mt-4 text-xl font-bold font-['Cormorant_Garamond']">
            Your cart is empty
          </h2>

          <p className="mt-2 text-xs leading-5 text-gray-500">
            Your selected gift cards will appear here. Explore our collection
            and add your favourites.
          </p>

          <button
            onClick={() => (window.location.href = '/gift-cards')}
            className="mt-5 rounded-lg bg-[#51232D] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#3E1922] transition"
          >
            Explore Gift Cards
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F5EF] text-[#292326] pb-10 font-['Montserrat'] text-[13px]">
      <header className="bg-white border-b border-[#E9E0D7]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-3">
          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 text-xs text-gray-500 hover:text-[#51232D] transition"
          >
            <ArrowLeft size={15} />
            Continue Shopping
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-4">
            <div>
              <div className="flex items-center gap-2 text-[#B89559] text-[9px] font-bold tracking-[0.18em] uppercase mb-1.5">
                <Sparkles size={11} />
                Thoughtful Gifting
              </div>

              <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight font-['Cormorant_Garamond'] leading-tight">
                Secure Checkout
              </h1>

              <p className="text-[11px] text-gray-500 mt-1">
                Review your cart and complete your purchase.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-[#F8F5EF] border border-[#E9E0D7] px-3 py-2.5">
              <ShieldCheck size={17} className="text-[#47745A]" />
              <div>
                <p className="text-[11px] font-bold text-[#292326]">
                  Safe & Secure
                </p>
                <p className="text-[9px] text-gray-500 mt-0.5">
                  Protected checkout
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-5 max-w-[480px]">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#51232D] text-white flex items-center justify-center text-[10px] font-bold">
                <Check size={12} />
              </span>
              <span className="text-[10px] font-semibold text-[#51232D]">
                Cart
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#51232D] text-white flex items-center justify-center text-[10px] font-bold">
                2
              </span>
              <span className="text-[10px] font-semibold text-[#51232D]">
                Payment
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center text-[10px] font-bold">
                3
              </span>
              <span className="text-[10px] font-semibold text-gray-400">
                Confirmation
              </span>
            </div>
          </div>
        </div>
      </header>

      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-4 items-start">
          <div className="space-y-4">
            <section className="bg-white border border-[#E9E0D7] rounded-xl overflow-hidden">
              <div className="px-4 sm:px-5 py-3 border-b border-[#F0EBE5] flex items-center justify-between">
                <div>
                  <h2 className="font-semibold text-sm">
                    Your Gift Cards
                  </h2>
                  <p className="text-[10px] text-gray-500 mt-1">
                    {checkoutItems.length} products · {totalQuantity} total quantity
                  </p>
                </div>

                <div className="w-8 h-8 rounded-lg bg-[#F8F5EF] flex items-center justify-center text-[#51232D]">
                  <ShoppingBag size={17} />
                </div>
              </div>

              <div className="divide-y divide-[#F0EBE5]">
                {checkoutItems.map((item, index) => (
                  <div key={item.id || index} className="p-3.5 sm:p-4">
                    <div className="flex gap-3">
                      <div className="w-[68px] h-[68px] sm:w-[76px] sm:h-[76px] shrink-0 rounded-lg bg-[#F8F5EF] border border-[#F0EBE5] overflow-hidden flex items-center justify-center">
                        {item.product_image ? (
                          <img
                            src={item.product_image}
                            alt={item.product_name}
                            className="w-full h-full object-contain p-2"
                          />
                        ) : (
                          <Gift size={25} className="text-[#51232D]" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-xs sm:text-[13px] font-semibold">
                            {item.product_name}
                          </h3>

                          <span className="text-[8px] uppercase tracking-wide bg-[#F8F5EF] text-[#87663C] px-2 py-1 rounded-full font-bold">
                            Gift Card
                          </span>
                        </div>

                        <p className="text-[10px] text-gray-500 mt-2">
                          Value: {formatPrice(item.amount, item.currency)}
                        </p>

                        <p className="text-[10px] text-gray-500 mt-1">
                          Quantity: {item.quantity}
                        </p>

                        <div className="mt-2">
                          {item.purchase_type === 'gift' ? (
                            <span className="inline-flex items-center gap-1 text-[9px] font-semibold bg-[#F8F0E3] text-[#916B32] rounded-full px-2.5 py-1">
                              <Gift size={10} />
                              Buying as a Gift
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[9px] font-semibold bg-[#EDF5EF] text-[#47745A] rounded-full px-2.5 py-1">
                              <UserRound size={10} />
                              For Myself
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-xs sm:text-[13px] font-bold text-[#51232D]">
                          {formatPrice(
                            item.amount * item.quantity,
                            item.currency
                          )}
                        </p>
                        <p className="text-[9px] text-gray-400 mt-1">
                          {formatPrice(item.amount, item.currency)} / item
                        </p>
                      </div>
                    </div>

                    {item.purchase_type === 'gift' && (
                      <div className="mt-3 ml-0 sm:ml-[88px] rounded-lg bg-[#FBF8F3] border border-[#F0E8DA] p-3">
                        <div className="flex items-center gap-2 mb-2.5">
                          <Gift size={13} className="text-[#A47C40]" />
                          <p className="text-[9px] font-bold tracking-wider uppercase text-[#87663C]">
                            Gift Recipient Details
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {item.gift_details?.recipient && (
                            <div className="flex items-start gap-2">
                              <UserRound size={12} className="text-[#A47C40] mt-0.5 shrink-0" />
                              <div>
                                <p className="text-[9px] text-gray-400">
                                  Recipient
                                </p>
                                <p className="text-[10px] font-semibold text-gray-700 mt-0.5">
                                  {item.gift_details.recipient}
                                </p>
                              </div>
                            </div>
                          )}

                          {item.gift_details?.email && (
                            <div className="flex items-start gap-2 min-w-0">
                              <Mail size={12} className="text-[#A47C40] mt-0.5 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-[9px] text-gray-400">
                                  Email Address
                                </p>
                                <p className="text-[10px] font-semibold text-gray-700 mt-0.5 break-all">
                                  {item.gift_details.email}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>

                        {item.gift_details?.message && (
                          <div className="mt-2.5 pt-2.5 border-t border-[#EDE2D1] flex items-start gap-2">
                            <MessageSquare size={12} className="text-[#A47C40] mt-0.5 shrink-0" />
                            <div>
                              <p className="text-[9px] text-gray-400">
                                Gift Message
                              </p>
                              <p className="text-[10px] text-gray-700 mt-1 leading-4">
                                {item.gift_details.message}
                              </p>
                            </div>
                          </div>
                        )}

                        {!item.gift_details?.email && (
                          <p className="text-[10px] text-red-500 mt-2">
                            Recipient email is missing. Please update the gift details in your cart.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="bg-[#FBF9F5] border-t border-[#F0EBE5] px-4 sm:px-5 py-2.5 flex items-center justify-between">
                <span className="text-[10px] text-gray-500">
                  Total quantity
                </span>
                <span className="text-xs font-bold text-[#51232D]">
                  {totalQuantity} items
                </span>
              </div>
            </section>

            <section className="bg-white border border-[#E9E0D7] rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="font-semibold text-sm">
                    Payment Method
                  </h2>
                  <p className="text-[10px] text-gray-500 mt-1">
                    Choose how you want to pay
                  </p>
                </div>

                <div className="w-8 h-8 rounded-lg bg-[#F8F5EF] flex items-center justify-center text-[#51232D]">
                  <CreditCard size={17} />
                </div>
              </div>

              <button
                onClick={() => setShowPaymentMethods(true)}
                className="w-full flex items-center gap-3 border border-[#E9E0D7] rounded-lg p-2.5 hover:border-[#B89559] transition text-left"
              >
                <div className="w-9 h-9 rounded-lg bg-[#F8F5EF] flex items-center justify-center text-[#51232D]">
                  {paymentMethod === 'UPI' ? (
                    <Smartphone size={18} />
                  ) : (
                    <CreditCard size={18} />
                  )}
                </div>

                <div className="flex-1">
                  <p className="text-xs font-semibold">
                    {paymentMethod}
                  </p>
                  <p className="text-[10px] text-gray-500 mt-0.5">
                    {
                      paymentMethods.find(
                        (method) => method.name === paymentMethod
                      )?.description
                    }
                  </p>
                </div>

                <span className="text-[10px] font-semibold text-[#51232D]">
                  Change
                </span>
                <ChevronRight size={15} className="text-gray-400" />
              </button>

              <div className="mt-3 bg-[#FBF9F5] border border-[#F0EBE5] rounded-lg p-2.5 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#B89559]">
                  <Coins size={17} />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold">
                    Redeem Coins
                  </p>
                  <p className="text-[9px] text-gray-500 mt-0.5">
                    Available: {formatPrice(coinBalance)} · Redeemable: {formatPrice(coinRedeemable)}
                  </p>
                </div>

                <button
                  onClick={() => setUseCoins(!useCoins)}
                  disabled={coinRedeemable <= 0}
                  className={`relative w-9 h-5 rounded-full transition shrink-0 ${
                    useCoins ? 'bg-[#51232D]' : 'bg-gray-300'
                  } disabled:opacity-40`}
                >
                  <span
                    className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition ${
                      useCoins ? 'left-[18px]' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>
            </section>

            <section className="bg-white border border-[#E9E0D7] rounded-xl p-4">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 rounded-lg bg-[#F8F5EF] flex items-center justify-center text-[#51232D]">
                  <Tag size={16} />
                </div>

                <div>
                  <h2 className="font-semibold text-sm">
                    Offers & Promo Codes
                  </h2>
                  <p className="text-[10px] text-gray-500 mt-0.5">
                    Save more on your purchase
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  placeholder="Enter promo code"
                  className="flex-1 min-w-0 border border-gray-200 rounded-lg px-3 py-2.5 text-xs outline-none focus:border-[#51232D]"
                />

                <button
                  onClick={handlePromoCode}
                  className="bg-[#51232D] text-white px-4 rounded-lg text-[10px] font-bold hover:bg-[#3E1922] transition"
                >
                  Apply
                </button>
              </div>

              {promoMessage && (
                <p className={`text-[10px] mt-2 ${
                  promoError ? 'text-red-500' : 'text-[#47745A]'
                }`}>
                  {promoMessage}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3">
                {offers.map((offer) => {
                  const selected = selectedOffer === offer.code;

                  return (
                    <button
                      key={offer.code}
                      onClick={() => applyOffer(offer)}
                      className={`relative text-left border rounded-lg p-3 transition ${
                        selected
                          ? 'border-[#51232D] bg-[#51232D]/5'
                          : 'border-[#E9E0D7] hover:border-[#B89559]'
                      }`}
                    >
                      {selected && (
                        <CheckCircle2
                          size={15}
                          className="absolute top-2.5 right-2.5 text-[#51232D]"
                        />
                      )}

                      <p className="text-[10px] font-bold pr-5">
                        {offer.title}
                      </p>

                      <p className="text-[9px] text-gray-500 mt-1.5">
                        {offer.description}
                      </p>

                      <p className="text-[9px] text-[#51232D] font-bold mt-2">
                        {offer.code}
                      </p>
                    </button>
                  );
                })}
              </div>

              {selectedOffer && (
                <button
                  onClick={removeOffer}
                  className="mt-2.5 text-[10px] text-red-500 font-semibold"
                >
                  Remove applied offer
                </button>
              )}
            </section>
          </div>

          <aside className="bg-white border border-[#E9E0D7] rounded-xl p-4 lg:sticky lg:top-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-base font-['Cormorant_Garamond']">
                  Order Summary
                </h2>
                <p className="text-[10px] text-gray-500 mt-0.5">
                  Your purchase breakdown
                </p>
              </div>

              <div className="w-8 h-8 rounded-lg bg-[#F8F5EF] flex items-center justify-center text-[#51232D]">
                <PackageCheck size={17} />
              </div>
            </div>

            <div className="mt-4 space-y-3 max-h-[280px] overflow-y-auto pr-1">
              {checkoutItems.map((item, index) => (
                <div key={item.id || index} className="flex gap-2.5">
                  <div className="w-10 h-10 rounded-lg bg-[#F8F5EF] border border-[#F0EBE5] overflow-hidden shrink-0 flex items-center justify-center">
                    {item.product_image ? (
                      <img
                        src={item.product_image}
                        alt={item.product_name}
                        className="w-full h-full object-contain p-1"
                      />
                    ) : (
                      <Gift size={17} className="text-[#51232D]" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-semibold leading-4">
                      {item.product_name}
                    </p>
                    <p className="text-[9px] text-gray-500 mt-0.5">
                      {formatPrice(item.amount, item.currency)} × {item.quantity}
                    </p>
                    <p className={`text-[8px] font-semibold mt-0.5 ${
                      item.purchase_type === 'gift'
                        ? 'text-[#A47C40]'
                        : 'text-[#47745A]'
                    }`}>
                      {item.purchase_type === 'gift'
                        ? 'Gift purchase'
                        : 'Personal purchase'}
                    </p>
                  </div>

                  <p className="text-[10px] font-bold whitespace-nowrap">
                    {formatPrice(item.amount * item.quantity, item.currency)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-[#F0EBE5] mt-4 pt-3 space-y-2.5 text-[10px]">
              <div className="flex justify-between">
                <span className="text-gray-500">
                  Subtotal ({totalQuantity} items)
                </span>
                <span className="font-semibold">
                  {formatPrice(subtotal, currencySymbol)}
                </span>
              </div>

              <div className="flex justify-between text-[#47745A]">
                <span>Promo Discount</span>
                <span>- {formatPrice(discount, currencySymbol)}</span>
              </div>

              <div className="flex justify-between text-[#47745A]">
                <span>Coins Redeemed</span>
                <span>- {formatPrice(coinDiscount, currencySymbol)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">
                  Delivery Charges
                </span>
                <span className="font-semibold text-[#47745A]">
                  FREE
                </span>
              </div>

              <div className="border-t border-[#F0EBE5] pt-3 mt-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs">
                    Total Payable
                  </span>
                  <span className="text-xl font-bold text-[#51232D]">
                    {formatPrice(payableAmount, currencySymbol)}
                  </span>
                </div>

                {discount > 0 && (
                  <p className="text-[9px] text-[#47745A] mt-1.5 text-right">
                    You save {formatPrice(discount, currencySymbol)}
                  </p>
                )}
              </div>
            </div>

            {paymentError && (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 flex gap-2">
                <AlertCircle size={15} className="text-red-500 shrink-0 mt-0.5" />
                <p className="text-[10px] leading-4 text-red-600">
                  {paymentError}
                </p>
              </div>
            )}

            <button
              onClick={handlePayment}
              disabled={loading || !checkoutItems.length}
              className="w-full mt-4 bg-[#51232D] hover:bg-[#3E1922] text-white rounded-lg py-3 flex items-center justify-center gap-2 text-xs font-bold transition disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={15} className="animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Lock size={13} />
                  Pay {formatPrice(payableAmount, currencySymbol)}
                  <ChevronRight size={15} />
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 mt-3 text-[9px] text-gray-400">
              <ShieldCheck size={12} />
              Secure and encrypted transaction
            </div>

            <div className="mt-3 pt-3 border-t border-[#F0EBE5] flex items-center justify-center gap-3 text-gray-400">
              <CreditCard size={15} />
              <Wallet size={15} />
              <Smartphone size={15} />
            </div>
          </aside>
        </div>
      </section>

      {showPaymentMethods && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowPaymentMethods(false)}
        >
          <div
            className="bg-white rounded-xl w-full max-w-sm p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-semibold text-base font-['Cormorant_Garamond']">
                  Payment Method
                </h2>
                <p className="text-[10px] text-gray-500 mt-0.5">
                  Choose your preferred payment option
                </p>
              </div>

              <button
                onClick={() => setShowPaymentMethods(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
              >
                <X size={15} />
              </button>
            </div>

            <div className="space-y-2">
              {paymentMethods.map((method) => {
                const Icon = method.icon;
                const selected = paymentMethod === method.name;

                return (
                  <button
                    key={method.name}
                    onClick={() => {
                      setPaymentMethod(method.name);
                      setShowPaymentMethods(false);

                      if (selectedOffer) {
                        const offer = offers.find(
                          (item) => item.code === selectedOffer
                        );

                        setPromoMessage(
                          offer?.method === method.name
                            ? 'Your offer is active.'
                            : `Select ${offer?.method} to activate your offer.`
                        );
                      }
                    }}
                    className={`w-full flex items-center gap-3 border rounded-lg p-2.5 text-left transition ${
                      selected
                        ? 'border-[#51232D] bg-[#51232D]/5'
                        : 'border-gray-200 hover:border-[#B89559]'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-lg bg-[#F8F5EF] flex items-center justify-center text-[#51232D]">
                      <Icon size={17} />
                    </div>

                    <div className="flex-1">
                      <p className="text-xs font-semibold">
                        {method.name}
                      </p>
                      <p className="text-[10px] text-gray-500 mt-0.5">
                        {method.description}
                      </p>
                    </div>

                    {selected && (
                      <CheckCircle2
                        size={17}
                        className="text-[#51232D]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setShowPaymentMethods(false)}
              className="w-full mt-4 bg-[#51232D] text-white rounded-lg py-2.5 text-xs font-bold hover:bg-[#3E1922]"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {isAuthOpen && (
        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          mode="login"
          onAuthSuccess={handleAuthSuccess}
        />
      )}
    </main>
  );
}
