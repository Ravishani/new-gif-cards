
'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    ArrowLeft, Check, CheckCircle2, X, CreditCard, Wallet, Gift,
    Smartphone, ShieldCheck, Lock, LoaderCircle, ShoppingBag,
    UserRound, Mail, MessageSquare, ChevronRight, PackageCheck,
    Tag, ShoppingCart, Info, Percent, TicketPercent,
    CircleCheck, ArrowRight, Shield, Clock3, BadgeCheck
} from 'lucide-react';
import AuthModal from '../components/AuthModal';

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000'
).replace(/\/+$/, '').replace(/\/api$/, '');

const PAYMENT_METHODS = [
    { name: 'UPI', value: 'upi', icon: Smartphone, description: 'Google Pay, PhonePe, Paytm' },
    { name: 'Debit Card', value: 'debit_card', icon: CreditCard, description: 'Debit card payments' },
    { name: 'Credit Card', value: 'credit_card', icon: CreditCard, description: 'Credit card payments' },
    { name: 'Net Banking', value: 'net_banking', icon: Wallet, description: 'All major banks' },
    { name: 'EMI', value: 'emi', icon: CreditCard, description: 'Eligible EMI payments' }
];

const normalizePurchaseType = (type) => {
    const value = String(type || 'personal').toLowerCase().trim();
    return ['gift', 'for-gift'].includes(value) ? 'gift' : 'personal';
};

const getImageUrl = (value) => {
    if (!value) return '';

    let imagePath = '';

    if (typeof value === 'string') {
        imagePath = value;
    } else if (typeof value === 'object') {
        imagePath =
            value.url ||
            value.secure_url ||
            value.path ||
            value.filename ||
            value.image ||
            value.src ||
            '';
    }

    if (!imagePath || typeof imagePath !== 'string') return '';

    imagePath = imagePath.trim().replace(/\\/g, '/');

    if (/^(https?:\/\/|data:|blob:)/i.test(imagePath)) return imagePath;
    if (imagePath.startsWith('//')) return `https:${imagePath}`;
    if (imagePath.startsWith('/')) return `${API_URL}${imagePath}`;
    if (imagePath.startsWith('uploads/')) return `${API_URL}/${imagePath}`;
    if (imagePath.startsWith('products/')) return `${API_URL}/uploads/${imagePath}`;

    return `${API_URL}/uploads/products/${imagePath}`;
};

const normalizeItem = (item = {}, index = 0) => {
    const product = item.product && typeof item.product === 'object'
        ? item.product
        : {};

    const amount = Number(item.amount ?? item.price ?? item.denomination ?? 0);

    const image =
        item.product_image ||
        item.image ||
        product.brand_logo ||
        product.images?.[0]?.url ||
        product.images?.[0] ||
        product.image ||
        '';

    return {
        id: String(
            item._id ||
            item.id ||
            `${product._id || item.product_id || item.sku || index}-${amount}-${index}`
        ),
        product_id: String(
            product._id ||
            product.id ||
            item.product_id ||
            (typeof item.product === 'string' ? item.product : '')
        ),
        product_name:
            item.product_name ||
            item.name ||
            product.name ||
            product.product_name ||
            'Gift Card',
        product_image: getImageUrl(image),
        amount,
        price: amount,
        denomination: String(item.denomination || amount),
        quantity: Math.max(1, Number(item.quantity || 1)),
        currency: item.currency_symbol || item.currency ||
            product.currency_symbol || '₹',
        currency_code: item.currency_code || product.currency_code || 'INR',
        purchase_type: normalizePurchaseType(item.purchase_type),
        gift_details: item.gift_details || null
    };
};

const formatPrice = (value, symbol = '₹') => {
    return `${symbol}${Number(value || 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;
};

const getProfileUser = (result) => (
    result?.user ||
    result?.data?.user ||
    result?.profile ||
    result?.data?.profile ||
    (result?.data?._id || result?.data?.id ? result.data : null) ||
    (result?._id || result?.id ? result : null)
);

const isCustomer = (user) => {
    if (!user) return false;

    const role = String(user.originalRole || user.role || '')
        .toLowerCase()
        .trim();

    return !role || ['user', 'customer'].includes(role);
};

const getResponseData = (result) => {
    if (!result) return {};

    if (result?.data?.order) return result.data.order;
    if (result?.order) return result.order;
    if (result?.data?.data?.order) return result.data.data.order;
    if (result?.data?.data) return result.data.data;
    if (result?.data) return result.data;

    return result;
};

const getRazorpayDetails = (result) => {
    const order = getResponseData(result);

    const razorpayOrder =
        order?.razorpay_order ||
        order?.razorpayOrder ||
        order?.razorpay ||
        result?.razorpay_order ||
        result?.data?.razorpay_order ||
        {};

    const razorpayOrderId =
        razorpayOrder?.id ||
        order?.razorpay_order_id ||
        order?.razorpayOrderId;

    const razorpayKey =
        order?.key ||
        order?.key_id ||
        order?.razorpay_key ||
        razorpayOrder?.key ||
        result?.key ||
        result?.key_id ||
        result?.razorpay_key ||
        result?.data?.key ||
        result?.data?.key_id ||
        result?.data?.razorpay_key;

    const razorpayAmount = Number(
        razorpayOrder?.amount ??
        order?.amount ??
        order?.razorpay_amount ??
        result?.amount ??
        result?.data?.amount ??
        0
    );

    const currency =
        razorpayOrder?.currency ||
        order?.razorpay_currency ||
        order?.currency ||
        'INR';

    const internalOrderId =
        order?.order_id ||
        order?._id ||
        order?.id ||
        result?.order_id ||
        result?.data?.order_id;

    return {
        order,
        razorpayOrderId,
        razorpayKey,
        razorpayAmount,
        currency,
        internalOrderId
    };
};

const getCouponList = (result) => {
    const possible = [
        result?.data?.coupons,
        result?.coupons,
        result?.result?.data,
        result?.data?.data,
        result?.data
    ];

    for (const value of possible) {
        if (Array.isArray(value)) return value;
    }

    return [];
};

const getCouponProducts = (coupon) => {
    const products = coupon?.product_ids || coupon?.products || [];

    if (!Array.isArray(products)) return [];

    return products.map(product => String(
        typeof product === 'object'
            ? product?._id || product?.id || ''
            : product
    )).filter(Boolean);
};

const getCouponMethods = (coupon) => {
    let methods = coupon?.payment_methods || ['all'];

    if (!Array.isArray(methods)) methods = [methods];

    methods = methods.map(value => String(value).toLowerCase());

    return methods.includes('all')
        ? PAYMENT_METHODS.map(method => method.value)
        : methods;
};

const getCouponDiscount = (coupon, subtotal) => {
    if (!coupon || subtotal < Number(coupon.min_order_amount || 0)) {
        return 0;
    }

    let discount = coupon.discount_type === 'percentage'
        ? subtotal * Number(coupon.discount_value || 0) / 100
        : Number(coupon.discount_value || 0);

    if (
        coupon.max_discount !== null &&
        coupon.max_discount !== undefined &&
        coupon.max_discount !== ''
    ) {
        discount = Math.min(discount, Number(coupon.max_discount));
    }

    return Math.min(Math.max(0, discount), subtotal);
};

const loadRazorpayScript = () => new Promise(resolve => {
    if (window.Razorpay) {
        resolve(true);
        return;
    }

    const existing = document.querySelector(
        'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existing) {
        if (window.Razorpay) {
            resolve(true);
            return;
        }

        existing.addEventListener('load', () => resolve(true), { once: true });
        existing.addEventListener('error', () => resolve(false), { once: true });
        return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
});

const SectionHeading = ({ icon: Icon, title, subtitle, right }) => (
    <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_12%,transparent)] flex items-center justify-center text-[var(--website-primary,#51232D)] shrink-0">
                <Icon size={15} />
            </div>
            <div className="min-w-0">
                <h2 className="text-[12px] font-bold text-[var(--website-text,#35151D)]">{title}</h2>
                {subtitle && (
                    <p className="text-[9px] text-gray-400 mt-0.5">{subtitle}</p>
                )}
            </div>
        </div>
        {right}
    </div>
);

const CouponCard = ({ coupon, item, eligible, onApply }) => {
    const discountLabel = coupon.discount_type === 'percentage'
        ? `${coupon.discount_value}% OFF`
        : `${formatPrice(coupon.discount_value, item.currency)} OFF`;

    return (
        <div className="w-[220px] sm:w-[235px] shrink-0 rounded-lg border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,#ffffff)] bg-[var(--website-surface,#FFFFFF)] overflow-hidden hover:border-[var(--website-secondary,#B89559)] transition-colors">
            <div className="p-2.5">
                <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[9px] font-extrabold text-[var(--website-primary,#51232D)] bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_12%,transparent)] border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] rounded px-2 py-1">
                        <TicketPercent size={11} />
                        {coupon.coupon_code}
                    </span>
                    <span className="text-[9px] font-bold text-[#47745A] whitespace-nowrap">
                        {discountLabel}
                    </span>
                </div>

                <p className="text-[10px] font-bold text-[var(--website-text,#35151D)] mt-2 truncate">
                    {coupon.title}
                </p>

                {coupon.description && (
                    <p className="text-[9px] text-gray-400 mt-1 line-clamp-2 leading-4">
                        {coupon.description}
                    </p>
                )}

                <div className="flex items-center justify-between gap-2 mt-2">
                    <span className={`text-[8px] ${eligible ? 'text-gray-500' : 'text-[#C47B36]'}`}>
                        {Number(coupon.min_order_amount || 0) > 0
                            ? `Min. ${formatPrice(coupon.min_order_amount, item.currency)}`
                            : 'No minimum'}
                    </span>

                    <button
                        type="button"
                        disabled={!eligible}
                        onClick={onApply}
                        className="px-3 py-1.5 rounded-md bg-[var(--website-primary,#51232D)] text-white text-[9px] font-bold hover:opacity-90 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition"
                    >
                        Apply
                    </button>
                </div>
            </div>
        </div>
    );
};

export default function CheckoutPage() {
    const [isMounted, setIsMounted] = useState(false);
    const [checkoutMode, setCheckoutMode] = useState('cart');

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [authChecking, setAuthChecking] = useState(true);
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [profile, setProfile] = useState(null);

    const [checkoutItems, setCheckoutItems] = useState([]);
    const [checkoutLoading, setCheckoutLoading] = useState(true);
    const [cartError, setCartError] = useState('');

    const [productCoupons, setProductCoupons] = useState({});
    const [selectedCoupons, setSelectedCoupons] = useState({});
    const [couponLoading, setCouponLoading] = useState({});
    const [couponError, setCouponError] = useState({});
    const [promoInputs, setPromoInputs] = useState({});

    const [paymentMethod, setPaymentMethod] = useState('upi');
    const [showPaymentMethods, setShowPaymentMethods] = useState(false);
    const [loading, setLoading] = useState(false);

    const [themeLoaded, setThemeLoaded] = useState(false);

    useEffect(() => {
        let active = true;

        const loadWebsiteColors = async () => {
            try {
                const response = await fetch(`${API_URL}/api/website-colors`, {
                    method: 'GET',
                    headers: { Accept: 'application/json' },
                    cache: 'no-store'
                });

                const result = await response.json().catch(() => ({}));

                if (!response.ok) {
                    throw new Error(result.message || 'Unable to load website colors.');
                }

                const settings =
                    result?.data?.settings ||
                    result?.data?.websiteColors ||
                    result?.settings ||
                    result?.websiteColors ||
                    result?.data ||
                    result ||
                    {};

                const colors = {
                    '--website-primary': settings.primaryColor || '#51232D',
                    '--website-secondary': settings.secondaryColor || '#B89559',
                    '--website-accent': settings.accentColor || '#DCC18F',
                    '--website-background': settings.backgroundColor || '#F8F5EF',
                    '--website-surface': settings.surfaceColor || '#FFFFFF',
                    '--website-text': settings.textColor || '#35151D'
                };

                if (!active) return;

                Object.entries(colors).forEach(([key, value]) => {
                    document.documentElement.style.setProperty(key, value);
                });

                setThemeLoaded(true);
            } catch (error) {
                console.error('Website colors loading error:', error);
                if (active) setThemeLoaded(true);
            }
        };

        loadWebsiteColors();

        const handleWebsiteColorsUpdated = () => loadWebsiteColors();

        window.addEventListener('websiteColorsUpdated', handleWebsiteColorsUpdated);

        return () => {
            active = false;
            window.removeEventListener('websiteColorsUpdated', handleWebsiteColorsUpdated);
        };
    }, []);

    const verifySession = useCallback(async () => {
        try {
            const response = await fetch(`${API_URL}/api/auth/profile`, {
                credentials: 'include',
                cache: 'no-store',
                headers: { Accept: 'application/json' }
            });

            if (!response.ok) return null;

            const result = await response.json();
            const user = getProfileUser(result);

            if (
                result?.status === false ||
                result?.success === false ||
                !user ||
                !isCustomer(user)
            ) {
                return null;
            }

            return user;
        } catch (error) {
            console.error('Session verification error:', error);
            return null;
        }
    }, []);

    const loadCart = useCallback(async () => {
        setCheckoutLoading(true);
        setCartError('');

        try {
            const response = await fetch(`${API_URL}/api/cart`, {
                credentials: 'include',
                cache: 'no-store',
                headers: { Accept: 'application/json' }
            });

            const result = await response.json();

            if (!response.ok) {
                if ([401, 403].includes(response.status)) {
                    setIsAuthenticated(false);
                    setIsAuthOpen(true);
                }

                throw new Error(result.message || 'Unable to load your cart.');
            }

            const items =
                result.data?.items ||
                result.cart?.items ||
                result.items ||
                [];

            setCheckoutItems(
                Array.isArray(items)
                    ? items.map((item, index) => normalizeItem(item, index))
                    : []
            );
        } catch (error) {
            console.error('Cart error:', error);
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
            setCartError('Product information is missing.');
            setCheckoutItems([]);
            setCheckoutLoading(false);
            return;
        }

        setCheckoutLoading(true);
        setCartError('');

        try {
            const response = await fetch(
                `${API_URL}/api/products/${encodeURIComponent(productId)}`,
                { credentials: 'include', cache: 'no-store' }
            );

            const result = await response.json();

            if (!response.ok || result.success === false || result.status === false) {
                throw new Error(result.message || 'Unable to load product.');
            }

            const product =
                result.data?.product ||
                result.data ||
                result.product ||
                result;

            const id = product._id || product.id || productId;

            const amount = requestedAmount > 0
                ? requestedAmount
                : Number(
                    product.price ||
                    product.selling_price ||
                    product.amount ||
                    product.min_price ||
                    0
                );

            if (!amount) {
                throw new Error('Product price is not available.');
            }

            setCheckoutItems([
                normalizeItem({
                    id,
                    product_id: id,
                    product_name: product.name || product.title || product.product_name,
                    product_image:
                        product.brand_logo ||
                        product.images?.[0]?.url ||
                        product.images?.[0] ||
                        product.image ||
                        product.product_image ||
                        '',
                    amount,
                    quantity,
                    currency_symbol: product.currency_symbol || '₹',
                    currency_code: product.currency_code || 'INR',
                    purchase_type: 'personal'
                })
            ]);
        } catch (error) {
            console.error('Single product error:', error);
            setCartError(error.message || 'Unable to load product.');
            setCheckoutItems([]);
        } finally {
            setCheckoutLoading(false);
        }
    }, []);

    const loadCheckoutData = useCallback(async (mode) => {
        if (mode === 'single') {
            await loadSingleProduct();
        } else {
            await loadCart();
        }
    }, [loadSingleProduct, loadCart]);

    const checkAuthAndLoad = useCallback(async (mode) => {
        setAuthChecking(true);

        const user = await verifySession();

        if (!user) {
            setProfile(null);
            setIsAuthenticated(false);
            setCheckoutItems([]);
            setCheckoutLoading(false);
            setIsAuthOpen(true);
            setAuthChecking(false);
            return;
        }

        setProfile(user);
        setIsAuthenticated(true);
        setIsAuthOpen(false);
        setAuthChecking(false);

        await loadCheckoutData(mode);
    }, [verifySession, loadCheckoutData]);

    useEffect(() => {
        setIsMounted(true);

        const params = new URLSearchParams(window.location.search);
        const mode = params.get('type') === 'single' ? 'single' : 'cart';

        setCheckoutMode(mode);
        checkAuthAndLoad(mode);

        const handleAuthChanged = () => checkAuthAndLoad(mode);

        const handleCartUpdate = async () => {
            const user = await verifySession();

            if (user) {
                setProfile(user);
                setIsAuthenticated(true);
                await loadCheckoutData(mode);
            } else {
                setProfile(null);
                setIsAuthenticated(false);
                setCheckoutItems([]);
                setIsAuthOpen(true);
            }
        };

        window.addEventListener('cartUpdated', handleCartUpdate);
        window.addEventListener('authChanged', handleAuthChanged);

        return () => {
            window.removeEventListener('cartUpdated', handleCartUpdate);
            window.removeEventListener('authChanged', handleAuthChanged);
        };
    }, [checkAuthAndLoad, loadCheckoutData, verifySession]);

    const loadProductCoupons = useCallback(async (items) => {
        const uniqueIds = [
            ...new Set(items.map(item => item.product_id).filter(Boolean))
        ];

        if (!uniqueIds.length) {
            setProductCoupons({});
            return;
        }

        setCouponLoading(
            Object.fromEntries(uniqueIds.map(id => [id, true]))
        );

        const results = await Promise.all(
            uniqueIds.map(async (productId) => {
                try {
                    const response = await fetch(
                        `${API_URL}/api/coupons/public?product_id=${encodeURIComponent(productId)}`,
                        {
                            method: 'GET',
                            credentials: 'include',
                            cache: 'no-store',
                            headers: { Accept: 'application/json' }
                        }
                    );

                    const result = await response.json();

                    if (
                        !response.ok ||
                        result.success === false ||
                        result.status === false
                    ) {
                        return [productId, []];
                    }

                    const coupons = getCouponList(result);

                    const validCoupons = coupons.filter(coupon => {
                        if (coupon.status && coupon.status !== 'active') {
                            return false;
                        }

                        const ids = getCouponProducts(coupon);

                        if (ids.length && !ids.includes(String(productId))) {
                            return false;
                        }

                        const now = new Date();

                        if (coupon.start_date && new Date(coupon.start_date) > now) {
                            return false;
                        }

                        if (coupon.expiry_date && new Date(coupon.expiry_date) < now) {
                            return false;
                        }

                        if (
                            coupon.usage_limit !== null &&
                            coupon.usage_limit !== undefined &&
                            Number(coupon.used_count || 0) >= Number(coupon.usage_limit)
                        ) {
                            return false;
                        }

                        return true;
                    });

                    return [productId, validCoupons];
                } catch (error) {
                    console.error('Coupon fetch error:', productId, error);
                    return [productId, []];
                }
            })
        );

        const couponMap = Object.fromEntries(results);

        setProductCoupons(couponMap);
        setCouponLoading({});

        setSelectedCoupons(previous => {
            const next = { ...previous };

            items.forEach(item => {
                const selected = next[item.id];

                if (
                    selected &&
                    !(couponMap[item.product_id] || []).some(
                        coupon => String(coupon._id) === String(selected._id)
                    )
                ) {
                    delete next[item.id];
                }
            });

            return next;
        });
    }, []);

    useEffect(() => {
        if (isAuthenticated && checkoutItems.length) {
            loadProductCoupons(checkoutItems);
        } else {
            setProductCoupons({});
            setSelectedCoupons({});
            setCouponLoading({});
        }
    }, [checkoutItems, isAuthenticated, loadProductCoupons]);

    const handleAuthSuccess = async (data = {}) => {
        const user = data.user || getProfileUser(data);

        if (user && !isCustomer(user)) {
            alert('Please login with a customer account.');
            return;
        }

        const verifiedUser = await verifySession();

        if (!verifiedUser) {
            setIsAuthenticated(false);
            setIsAuthOpen(true);
            alert('Login verification failed. Please try again.');
            return;
        }

        setProfile(verifiedUser);
        setIsAuthenticated(true);
        setIsAuthOpen(false);
        setCartError('');

        await loadCheckoutData(checkoutMode);
        window.dispatchEvent(new Event('authChanged'));
    };

    const subtotal = useMemo(() => (
        checkoutItems.reduce(
            (total, item) => total + Number(item.amount) * Number(item.quantity),
            0
        )
    ), [checkoutItems]);

    const totalQuantity = useMemo(() => (
        checkoutItems.reduce(
            (total, item) => total + Number(item.quantity || 1),
            0
        )
    ), [checkoutItems]);

    const productBreakdown = useMemo(() => (
        checkoutItems.map(item => {
            const itemSubtotal = Number(item.amount) * Number(item.quantity);
            const coupon = selectedCoupons[item.id] || null;
            const discount = coupon
                ? getCouponDiscount(coupon, itemSubtotal)
                : 0;

            return {
                ...item,
                itemSubtotal,
                coupon,
                discount,
                payable: Math.max(0, itemSubtotal - discount)
            };
        })
    ), [checkoutItems, selectedCoupons]);

    const discount = productBreakdown.reduce(
        (total, item) => total + item.discount,
        0
    );

    const payableAmount = Math.max(0, subtotal - discount);
    const currencySymbol = checkoutItems[0]?.currency || '₹';

    const allowedPaymentMethods = useMemo(() => {
        const coupons = productBreakdown
            .filter(item => item.coupon && item.discount > 0)
            .map(item => item.coupon);

        if (!coupons.length) {
            return PAYMENT_METHODS.map(method => method.value);
        }

        return PAYMENT_METHODS
            .map(method => method.value)
            .filter(method => coupons.every(coupon =>
                getCouponMethods(coupon).includes(method)
            ));
    }, [productBreakdown]);

    useEffect(() => {
        if (
            allowedPaymentMethods.length &&
            !allowedPaymentMethods.includes(paymentMethod)
        ) {
            setPaymentMethod(allowedPaymentMethods[0]);
        }
    }, [allowedPaymentMethods, paymentMethod]);

    const currentPayment = PAYMENT_METHODS.find(
        method => method.value === paymentMethod
    );

    const applyCoupon = (item, coupon) => {
        const itemSubtotal = Number(item.amount) * Number(item.quantity);
        const minimum = Number(coupon.min_order_amount || 0);

        if (itemSubtotal < minimum) {
            setCouponError(previous => ({
                ...previous,
                [item.id]: `Minimum purchase amount is ${formatPrice(minimum, item.currency)}.`
            }));
            return;
        }

        const methods = getCouponMethods(coupon);

        const commonMethods = PAYMENT_METHODS
            .map(method => method.value)
            .filter(method => methods.includes(method))
            .filter(method => productBreakdown.every(product => {
                if (product.id === item.id) return true;

                const existing = selectedCoupons[product.id];

                return !existing || getCouponMethods(existing).includes(method);
            }));

        if (!commonMethods.length) {
            setCouponError(previous => ({
                ...previous,
                [item.id]: 'This coupon conflicts with another applied coupon. Remove the other coupon first.'
            }));
            return;
        }

        setSelectedCoupons(previous => ({
            ...previous,
            [item.id]: coupon
        }));

        if (!commonMethods.includes(paymentMethod)) {
            setPaymentMethod(commonMethods[0]);
        }

        setCouponError(previous => ({
            ...previous,
            [item.id]: ''
        }));
    };

    const removeCoupon = (itemId) => {
        setSelectedCoupons(previous => {
            const next = { ...previous };
            delete next[itemId];
            return next;
        });

        setCouponError(previous => ({
            ...previous,
            [itemId]: ''
        }));
    };

    const applyPromoCode = (item) => {
        const code = String(promoInputs[item.id] || '')
            .trim()
            .toUpperCase();

        if (!code) {
            setCouponError(previous => ({
                ...previous,
                [item.id]: 'Please enter a coupon code.'
            }));
            return;
        }

        const coupon = (productCoupons[item.product_id] || []).find(
            value => String(value.coupon_code || '').toUpperCase() === code
        );

        if (!coupon) {
            setCouponError(previous => ({
                ...previous,
                [item.id]: 'Invalid coupon or coupon is not available for this product.'
            }));
            return;
        }

        applyCoupon(item, coupon);
    };

    const handlePayment = async () => {
        if (loading) return;

        const user = await verifySession();

        if (!user) {
            setProfile(null);
            setIsAuthenticated(false);
            setIsAuthOpen(true);
            return;
        }

        if (!checkoutItems.length) {
            alert('Your cart is empty.');
            return;
        }

        if (checkoutItems.some(item => !item.product_id)) {
            alert('A product ID is missing. Please reload your cart.');
            return;
        }

        if (
            checkoutItems.some(
                item => item.purchase_type === 'gift' && !item.gift_details?.email
            )
        ) {
            alert('Please update the missing gift recipient email.');
            return;
        }

        if (
            productBreakdown.some(item => item.coupon && item.discount > 0) &&
            !allowedPaymentMethods.includes(paymentMethod)
        ) {
            alert('Selected payment method is not allowed by your applied coupons.');
            return;
        }

        const email = user.email || user.email_address || '';
        const phone = user.mobile || user.phone ||
            user.mobile_number || user.phone_number || '';

        if (!email || !phone) {
            alert('Your account email or mobile number is missing. Please update your profile.');
            return;
        }

        if (payableAmount <= 0) {
            alert('The payable amount must be greater than zero.');
            return;
        }

        setLoading(true);

        try {
            const scriptLoaded = await loadRazorpayScript();

            if (!scriptLoaded || !window.Razorpay) {
                throw new Error('Unable to load Razorpay. Please try again.');
            }

            const appliedCoupons = productBreakdown
                .filter(item => item.coupon && item.discount > 0)
                .map(item => ({
                    coupon_id: item.coupon._id,
                    coupon_code: item.coupon.coupon_code,
                    product_id: item.product_id,
                    product_name: item.product_name,
                    discount_type: item.coupon.discount_type,
                    discount_value: Number(item.coupon.discount_value),
                    discount: Number(item.discount.toFixed(2)),
                    payment_methods: item.coupon.payment_methods || ['all'],
                    selected_payment_method: paymentMethod
                }));

            const paymentData = {
                checkout_type: checkoutMode,

                items: productBreakdown.map(item => ({
                    product_id: item.product_id,
                    product_name: item.product_name,
                    amount: Number(item.amount),
                    price: Number(item.amount),
                    denomination: item.denomination,
                    quantity: Number(item.quantity),
                    currency: item.currency,
                    currency_code: item.currency_code,
                    purchase_type: item.purchase_type,
                    gift_details: item.purchase_type === 'gift'
                        ? item.gift_details
                        : null,
                    coupon_code: item.coupon?.coupon_code || null,
                    coupon_id: item.coupon?._id || null,
                    discount: Number(item.discount.toFixed(2)),
                    item_total: Number(item.itemSubtotal.toFixed(2)),
                    item_payable: Number(item.payable.toFixed(2))
                })),

                subtotal: Number(subtotal.toFixed(2)),
                payment_method: 'razorpay',
                selected_payment_method: paymentMethod,
                applied_coupons: appliedCoupons,

                coupon_code: appliedCoupons.length === 1
                    ? appliedCoupons[0].coupon_code
                    : null,

                discount: Number(discount.toFixed(2)),
                payable_amount: Number(payableAmount.toFixed(2)),
                currency: 'INR',
                email,
                phone,
                customer_name: user.name || user.full_name || 'Tranzift Customer'
            };

            console.log('========== TRANZIFT CHECKOUT REQUEST ==========');
            console.log('Subtotal:', paymentData.subtotal);
            console.log('Discount:', paymentData.discount);
            console.log('Payable:', paymentData.payable_amount);
            console.log('Coupons:', paymentData.applied_coupons);
            console.log('Payment Method:', paymentData.selected_payment_method);
            console.log('================================================');

            const orderResponse = await fetch(`${API_URL}/api/orders/store`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json'
                },
                body: JSON.stringify(paymentData)
            });

            const orderResult = await orderResponse.json();

            if (
                !orderResponse.ok ||
                orderResult.status === false ||
                orderResult.success === false
            ) {
                throw new Error(
                    orderResult.message || 'Unable to create payment order.'
                );
            }

            const {
                order,
                razorpayOrderId,
                razorpayKey,
                razorpayAmount,
                currency,
                internalOrderId
            } = getRazorpayDetails(orderResult);

            console.log('========== TRANZIFT RAZORPAY RESPONSE ==========');
            console.log('Full API Response:', orderResult);
            console.log('Parsed Order:', order);
            console.log('Razorpay Order ID:', razorpayOrderId);
            console.log('Razorpay Key Available:', Boolean(razorpayKey));
            console.log('Razorpay Amount Paise:', razorpayAmount);
            console.log('Razorpay Amount Rupees:', razorpayAmount / 100);
            console.log('Frontend Expected Rupees:', payableAmount);
            console.log('=================================================');

            if (!razorpayOrderId) {
                throw new Error(
                    'Razorpay order ID is missing in the backend response.'
                );
            }

            if (!razorpayKey) {
                throw new Error(
                    'Razorpay key is missing. Check your backend Razorpay key configuration.'
                );
            }

            if (!Number.isFinite(razorpayAmount) || razorpayAmount <= 0) {
                throw new Error(
                    'Invalid Razorpay amount received from backend.'
                );
            }

            const expectedAmountPaise = Math.round(payableAmount * 100);

            if (razorpayAmount !== expectedAmountPaise) {
                throw new Error(
                    `Payment amount mismatch. Your checkout total is ${formatPrice(payableAmount, currencySymbol)}, but the backend created a Razorpay order for ${formatPrice(razorpayAmount / 100, currencySymbol)}. Please try again.`
                );
            }

            const options = {
                key: razorpayKey,
                amount: razorpayAmount,
                currency,
                name: 'Tranzift',
                description: 'Gift Card Purchase',
                order_id: razorpayOrderId,

                prefill: {
                    name: user.name || user.full_name || '',
                    email,
                    contact: String(phone).replace(/\D/g, '')
                },

                notes: {
                    internal_order_id: String(internalOrderId || ''),
                    checkout_type: checkoutMode,
                    selected_payment_method: paymentMethod,
                    coupon_codes: appliedCoupons
                        .map(coupon => coupon.coupon_code)
                        .join(',')
                },

                config: {
                    display: {
                        blocks: {
                            selected_method: {
                                name: `${currentPayment?.name || 'Payment'} Payment`,
                                instruments: [{
                                    method: paymentMethod === 'upi'
                                        ? 'upi'
                                        : ['debit_card', 'credit_card'].includes(paymentMethod)
                                            ? 'card'
                                            : paymentMethod === 'net_banking'
                                                ? 'netbanking'
                                                : 'emi'
                                }]
                            }
                        },
                        sequence: ['block.selected_method'],
                        preferences: {
                            show_default_blocks: false
                        }
                    }
                },

                theme: {
                    color: getComputedStyle(document.documentElement)
                        .getPropertyValue('--website-primary').trim() || '#51232D'
                },

                modal: {
                    ondismiss: () => {
                        setLoading(false);
                    }
                },

                handler: async (paymentResponse) => {
                    try {
                        const verifyResponse = await fetch(
                            `${API_URL}/api/orders/success`,
                            {
                                method: 'POST',
                                credentials: 'include',
                                headers: {
                                    'Content-Type': 'application/json',
                                    Accept: 'application/json'
                                },
                                body: JSON.stringify({
                                    razorpay_order_id: paymentResponse.razorpay_order_id,
                                    razorpay_payment_id: paymentResponse.razorpay_payment_id,
                                    razorpay_signature: paymentResponse.razorpay_signature
                                })
                            }
                        );

                        const verifyResult = await verifyResponse.json();

                        if (
                            !verifyResponse.ok ||
                            verifyResult.status === false ||
                            verifyResult.success === false
                        ) {
                            throw new Error(
                                verifyResult.message ||
                                'Payment verification failed. Please contact support.'
                            );
                        }

                        const verifiedOrder = getResponseData(verifyResult);

                        const finalOrderId =
                            verifiedOrder.order_id ||
                            verifiedOrder._id ||
                            verifiedOrder.id ||
                            internalOrderId;

                        if (!finalOrderId) {
                            throw new Error(
                                'Payment successful, but order reference was not returned. Please contact support.'
                            );
                        }

                        window.location.href = '/profile';
                    } catch (error) {
                        console.error('Payment verification error:', error);
                        alert(error.message || 'Payment verification is pending.');
                        setLoading(false);
                    }
                }
            };

            const razorpay = new window.Razorpay(options);

            razorpay.on('payment.failed', response => {
                console.error('Razorpay payment failed:', response.error);

                alert(
                    response.error?.description ||
                    'Payment failed. Please try again.'
                );

                setLoading(false);
            });

            razorpay.open();
        } catch (error) {
            console.error('Payment error:', error);
            alert(error.message || 'Unable to process payment.');
            setLoading(false);
        }
    };

    const goBack = () => window.history.back();

    if (!isMounted || authChecking || checkoutLoading || !themeLoaded) {
        return (
            <main className="min-h-screen bg-[var(--website-background,#F8F5EF)] flex items-center justify-center font-['Montserrat']">
                <div className="flex flex-col items-center gap-2">
                    <LoaderCircle size={25} className="animate-spin text-[var(--website-primary,#51232D)]" />
                    <p className="text-[10px] font-semibold text-[var(--website-primary,#51232D)]">
                        Preparing checkout...
                    </p>
                </div>
            </main>
        );
    }

    if (!isAuthenticated) {
        return (
            <main className="min-h-screen bg-[var(--website-background,#F8F5EF)] flex items-center justify-center px-4 font-['Montserrat']">
                <div className="w-full max-w-sm bg-[var(--website-surface,#FFFFFF)] border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,white)] rounded-xl p-6 text-center shadow-sm">
                    <div className="w-12 h-12 mx-auto rounded-xl bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_13%,transparent)] flex items-center justify-center">
                        <Lock size={21} className="text-[var(--website-primary,#51232D)]" />
                    </div>

                    <h2 className="text-base font-bold text-[var(--website-text,#35151D)] mt-3">
                        Login Required
                    </h2>

                    <p className="text-[10px] text-gray-500 mt-2 leading-5">
                        Sign in to access your cart and complete your purchase securely.
                    </p>

                    <button
                        onClick={() => setIsAuthOpen(true)}
                        className="w-full mt-4 bg-[var(--website-primary,#51232D)] hover:opacity-90 text-white rounded-lg py-2.5 text-[10px] font-bold transition"
                    >
                        Login to Continue
                    </button>

                    <button
                        onClick={goBack}
                        className="mt-3 text-[10px] text-gray-500 hover:text-[var(--website-primary,#51232D)]"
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
            <main className="min-h-screen bg-[var(--website-background,#F8F5EF)] flex items-center justify-center px-4 font-['Montserrat']">
                <div className="max-w-sm w-full bg-[var(--website-surface,#FFFFFF)] border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,white)] rounded-xl p-6 text-center">
                    <ShoppingBag size={26} className="mx-auto text-[var(--website-primary,#51232D)]" />

                    <h2 className="text-sm font-bold mt-3 text-[var(--website-text,#35151D)]">
                        Unable to load checkout
                    </h2>

                    <p className="text-[10px] text-gray-500 mt-2">
                        {cartError}
                    </p>

                    <button
                        onClick={() => loadCheckoutData(checkoutMode)}
                        className="mt-4 bg-[var(--website-primary,#51232D)] text-white rounded-lg px-5 py-2.5 text-[10px] font-bold"
                    >
                        Try Again
                    </button>
                </div>
            </main>
        );
    }

    if (!checkoutItems.length) {
        return (
            <main className="min-h-screen bg-[var(--website-background,#F8F5EF)] flex items-center justify-center px-4 font-['Montserrat']">
                <div className="w-full max-w-sm rounded-xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,white)] bg-[var(--website-surface,#FFFFFF)] p-7 text-center">
                    <div className="w-12 h-12 rounded-xl bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_13%,transparent)] mx-auto flex items-center justify-center">
                        <ShoppingCart size={22} className="text-[var(--website-primary,#51232D)]" />
                    </div>

                    <h2 className="mt-3 text-base font-bold text-[var(--website-text,#35151D)]">
                        Your cart is empty
                    </h2>

                    <p className="mt-2 text-[10px] text-gray-500">
                        Your selected gift cards will appear here.
                    </p>

                    <button
                        onClick={() => window.location.href = '/gift-cards'}
                        className="mt-4 rounded-lg bg-[var(--website-primary,#51232D)] px-5 py-2.5 text-[10px] font-bold text-white"
                    >
                        Explore Gift Cards <ArrowRight size={12} className="inline ml-1" />
                    </button>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[var(--website-background,#F8F5EF)] text-[var(--website-text,#35151D)] pb-8 font-['Montserrat'] text-[12px]">
            <header className="bg-[var(--website-surface,#FFFFFF)] border-b border-[color-mix(in_srgb,var(--website-secondary,#B89559)_22%,white)]">
                <div className="max-w-[1120px] mx-auto px-4 sm:px-5">
                    <div className="h-[52px] flex items-center justify-between">
                        <button
                            onClick={goBack}
                            className="inline-flex items-center gap-1.5 text-[9px] font-semibold text-gray-500 hover:text-[var(--website-primary,#51232D)] transition"
                        >
                            <ArrowLeft size={14} />
                            Continue Shopping
                        </button>

                        <div className="flex items-center gap-1.5">
                            <div className="w-6 h-6 rounded-md bg-[var(--website-primary,#51232D)] text-white flex items-center justify-center font-bold text-[11px]">
                                T
                            </div>
                            <span className="font-extrabold text-[13px] tracking-tight text-[var(--website-primary,#51232D)]">
                                TRANZIFT
                            </span>
                        </div>

                        <div className="hidden sm:flex items-center gap-1.5 text-[9px] text-[#47745A] font-semibold">
                            <Lock size={11} />
                            Secure Checkout
                        </div>
                    </div>
                </div>
            </header>

            <section className="max-w-[1120px] mx-auto px-4 sm:px-5 pt-5 pb-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-[8px] font-bold tracking-[0.16em] uppercase text-[var(--website-secondary,#B89559)] mb-1">
                            Complete your purchase
                        </p>

                        <h1 className="text-[21px] sm:text-[23px] font-extrabold tracking-tight text-[var(--website-text,#35151D)]">
                            Checkout
                        </h1>

                        <p className="text-[9px] text-gray-500 mt-1">
                            Review your gift cards and choose a payment method.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1.5">
                            <span className="w-5 h-5 rounded-full bg-[var(--website-primary,#51232D)] text-white flex items-center justify-center">
                                <Check size={11} />
                            </span>
                            <span className="text-[9px] font-bold text-[var(--website-primary,#51232D)]">Cart</span>
                        </div>

                        <span className="w-6 h-px bg-[var(--website-accent,#DCC18F)]" />

                        <div className="flex items-center gap-1.5">
                            <span className="w-5 h-5 rounded-full bg-[var(--website-primary,#51232D)] text-white flex items-center justify-center text-[9px] font-bold">2</span>
                            <span className="text-[9px] font-bold text-[var(--website-primary,#51232D)]">Payment</span>
                        </div>

                        <span className="w-6 h-px bg-gray-200" />

                        <div className="flex items-center gap-1.5">
                            <span className="w-5 h-5 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center text-[9px] font-bold">3</span>
                            <span className="text-[9px] font-semibold text-gray-400">Done</span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-4">
                    {[
                        { icon: ShieldCheck, title: 'Secure Payment', desc: 'Protected checkout' },
                        { icon: BadgeCheck, title: 'Digital Gifting', desc: 'Easy delivery' },
                        { icon: Clock3, title: 'Quick Checkout', desc: 'Simple process' }
                    ].map((item, index) => (
                        <div
                            key={index}
                            className="flex items-center gap-2 bg-[color-mix(in_srgb,var(--website-surface,#FFFFFF)_85%,transparent)] border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_20%,white)] rounded-lg px-2.5 py-2"
                        >
                            <item.icon size={14} className="text-[var(--website-secondary,#B89559)] shrink-0" />
                            <div className="min-w-0">
                                <p className="text-[8px] sm:text-[9px] font-bold text-[var(--website-text,#35151D)] truncate">
                                    {item.title}
                                </p>
                                <p className="text-[8px] text-gray-400 truncate">
                                    {item.desc}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="max-w-[1120px] mx-auto px-4 sm:px-5">
                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-4 items-start">
                    <div className="space-y-3">
                        <section className="bg-[var(--website-surface,#FFFFFF)] border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_20%,white)] rounded-xl overflow-hidden">
                            <div className="px-3.5 sm:px-4 py-3 border-b border-gray-100">
                                <SectionHeading
                                    icon={ShoppingBag}
                                    title="Your Gift Cards"
                                    subtitle={`${checkoutItems.length} products · ${totalQuantity} items`}
                                    right={
                                        <span className="text-[8px] font-bold text-[var(--website-primary,#51232D)] bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_13%,transparent)] px-2 py-1 rounded-md">
                                            {totalQuantity} ITEMS
                                        </span>
                                    }
                                />
                            </div>

                            <div className="divide-y divide-gray-100">
                                {productBreakdown.map((item, index) => {
                                    const coupons = productCoupons[item.product_id] || [];
                                    const selectedCoupon = selectedCoupons[item.id];
                                    const isCouponLoading = couponLoading[item.product_id];

                                    return (
                                        <div key={item.id || index} className="p-3.5 sm:p-4">
                                            <div className="flex gap-3">
                                                <div className="w-[64px] h-[64px] sm:w-[70px] sm:h-[70px] shrink-0 rounded-lg bg-[var(--website-background,#F8F5EF)] border border-gray-100 overflow-hidden flex items-center justify-center">
                                                    {item.product_image ? (
                                                        <img
                                                            src={item.product_image}
                                                            alt={item.product_name}
                                                            className="w-full h-full object-contain p-2"
                                                            onError={e => {
                                                                e.currentTarget.onerror = null;
                                                                e.currentTarget.style.display = 'none';
                                                            }}
                                                        />
                                                    ) : (
                                                        <Gift size={24} className="text-[var(--website-primary,#51232D)]" />
                                                    )}
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <h3 className="text-[11px] font-bold text-[var(--website-text,#35151D)]">
                                                            {item.product_name}
                                                        </h3>

                                                        <span className="text-[7px] font-bold uppercase bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_13%,transparent)] text-[var(--website-primary,#51232D)] px-1.5 py-0.5 rounded">
                                                            Digital Gift Card
                                                        </span>
                                                    </div>

                                                    <p className="text-[9px] text-gray-400 mt-1.5">
                                                        Value:{' '}
                                                        <span className="font-semibold text-[var(--website-text,#35151D)]">
                                                            {formatPrice(item.amount, item.currency)}
                                                        </span>
                                                        <span className="mx-1.5 text-gray-300">|</span>
                                                        Qty:{' '}
                                                        <span className="font-semibold text-[var(--website-text,#35151D)]">
                                                            {item.quantity}
                                                        </span>
                                                    </p>

                                                    <div className="mt-2">
                                                        {item.purchase_type === 'gift' ? (
                                                            <span className="inline-flex items-center gap-1 text-[8px] font-semibold bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_15%,transparent)] text-[var(--website-primary,#51232D)] rounded px-2 py-1">
                                                                <Gift size={10} /> Buying as a Gift
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 text-[8px] font-semibold bg-[#EDF5EF] text-[#47745A] rounded px-2 py-1">
                                                                <UserRound size={10} /> For Myself
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="text-right shrink-0">
                                                    <p className="text-[12px] font-extrabold text-[var(--website-primary,#51232D)]">
                                                        {formatPrice(item.itemSubtotal, item.currency)}
                                                    </p>

                                                    <p className="text-[8px] text-gray-400 mt-1">
                                                        {formatPrice(item.amount, item.currency)} / unit
                                                    </p>

                                                    {item.discount > 0 && (
                                                        <p className="text-[8px] font-bold text-[#47745A] mt-1">
                                                            Saved {formatPrice(item.discount, item.currency)}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {item.purchase_type === 'gift' && (
                                                <div className="mt-3 rounded-lg bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_9%,white)] border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,white)] p-2.5">
                                                    <div className="flex items-center gap-1.5 mb-2">
                                                        <Gift size={12} className="text-[var(--website-secondary,#B89559)]" />
                                                        <p className="text-[8px] font-bold uppercase tracking-wide text-[var(--website-primary,#51232D)]">
                                                            Gift Recipient
                                                        </p>
                                                    </div>

                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                        {item.gift_details?.recipient && (
                                                            <div className="flex items-center gap-1.5">
                                                                <UserRound size={11} className="text-[var(--website-secondary,#B89559)]" />
                                                                <span className="text-[9px] text-[var(--website-text,#35151D)]">
                                                                    {item.gift_details.recipient}
                                                                </span>
                                                            </div>
                                                        )}

                                                        {item.gift_details?.email && (
                                                            <div className="flex items-center gap-1.5 min-w-0">
                                                                <Mail size={11} className="text-[var(--website-secondary,#B89559)] shrink-0" />
                                                                <span className="text-[9px] text-[var(--website-text,#35151D)] break-all">
                                                                    {item.gift_details.email}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {item.gift_details?.message && (
                                                        <div className="mt-2 pt-2 border-t border-[color-mix(in_srgb,var(--website-secondary,#B89559)_20%,white)] flex gap-1.5">
                                                            <MessageSquare size={11} className="text-[var(--website-secondary,#B89559)] mt-0.5 shrink-0" />
                                                            <p className="text-[9px] text-gray-600">
                                                                {item.gift_details.message}
                                                            </p>
                                                        </div>
                                                    )}

                                                    {!item.gift_details?.email && (
                                                        <p className="text-[9px] text-red-500 mt-2">
                                                            Recipient email is missing. Update gift details in your cart.
                                                        </p>
                                                    )}
                                                </div>
                                            )}

                                            <div className="mt-3 rounded-lg border border-gray-100 bg-[var(--website-surface,#FFFFFF)] overflow-hidden">
                                                <div className="px-3 py-2 flex items-center justify-between bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_8%,white)] border-b border-gray-100">
                                                    <div className="flex items-center gap-2">
                                                        <TicketPercent size={14} className="text-[var(--website-secondary,#B89559)]" />

                                                        <span className="text-[9px] font-bold text-[var(--website-text,#35151D)]">
                                                            Available Offers
                                                        </span>

                                                        {coupons.length > 0 && (
                                                            <span className="text-[8px] font-bold text-[var(--website-primary,#51232D)] bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_18%,white)] rounded-full px-1.5 py-0.5">
                                                                {coupons.length}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {isCouponLoading && (
                                                        <LoaderCircle size={13} className="animate-spin text-[var(--website-primary,#51232D)]" />
                                                    )}
                                                </div>

                                                <div className="p-2.5">
                                                    {selectedCoupon ? (
                                                        <div className="rounded-lg border border-[#D8E9DA] bg-[#F5F9F4] p-2.5">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-7 h-7 rounded-md bg-[#E3F0E3] text-[#47745A] flex items-center justify-center shrink-0">
                                                                    <CheckCircle2 size={15} />
                                                                </div>

                                                                <div className="flex-1 min-w-0">
                                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                                        <span className="text-[9px] font-extrabold text-[#47745A]">
                                                                            {selectedCoupon.coupon_code}
                                                                        </span>

                                                                        <span className="text-[8px] bg-[#E3F0E3] text-[#47745A] px-1.5 py-0.5 rounded">
                                                                            APPLIED
                                                                        </span>
                                                                    </div>

                                                                    <p className="text-[8px] text-gray-500 mt-0.5 truncate">
                                                                        {selectedCoupon.title}
                                                                    </p>
                                                                </div>

                                                                <div className="text-right shrink-0">
                                                                    <p className="text-[10px] font-extrabold text-[#47745A]">
                                                                        -{formatPrice(item.discount, item.currency)}
                                                                    </p>

                                                                    <button
                                                                        type="button"
                                                                        onClick={() => removeCoupon(item.id)}
                                                                        className="text-[8px] font-semibold text-red-500 hover:text-red-700 mt-0.5"
                                                                    >
                                                                        Remove
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            {isCouponLoading ? (
                                                                <div className="py-4 flex items-center justify-center gap-2 text-[9px] text-gray-400">
                                                                    <LoaderCircle size={14} className="animate-spin text-[var(--website-primary,#51232D)]" />
                                                                    Loading offers...
                                                                </div>
                                                            ) : coupons.length > 0 ? (
                                                                <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin">
                                                                    {coupons.map((coupon, couponIndex) => {
                                                                        const minimum = Number(coupon.min_order_amount || 0);
                                                                        const eligible = item.itemSubtotal >= minimum;

                                                                        return (
                                                                            <CouponCard
                                                                                key={coupon._id || coupon.coupon_code || couponIndex}
                                                                                coupon={coupon}
                                                                                item={item}
                                                                                eligible={eligible}
                                                                                onApply={() => applyCoupon(item, coupon)}
                                                                            />
                                                                        );
                                                                    })}
                                                                </div>
                                                            ) : (
                                                                <div className="py-3 text-center">
                                                                    <p className="text-[9px] text-gray-400">
                                                                        No offers available for this product.
                                                                    </p>
                                                                </div>
                                                            )}

                                                            <div className="flex items-center gap-2 mt-2.5 pt-2.5 border-t border-dashed border-gray-200">
                                                                <div className="relative flex-1">
                                                                    <Tag size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />

                                                                    <input
                                                                        type="text"
                                                                        value={promoInputs[item.id] || ''}
                                                                        onChange={e => setPromoInputs(previous => ({
                                                                            ...previous,
                                                                            [item.id]: e.target.value.toUpperCase()
                                                                        }))}
                                                                        placeholder="Enter coupon code"
                                                                        className="w-full h-[32px] border border-gray-200 rounded-md pl-7 pr-2 text-[9px] outline-none focus:border-[var(--website-secondary,#B89559)] focus:ring-1 focus:ring-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] transition"
                                                                    />
                                                                </div>

                                                                <button
                                                                    type="button"
                                                                    onClick={() => applyPromoCode(item)}
                                                                    className="h-[32px] px-4 rounded-md bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_15%,white)] hover:bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,white)] border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,white)] text-[var(--website-primary,#51232D)] text-[9px] font-bold transition"
                                                                >
                                                                    Apply Code
                                                                </button>
                                                            </div>
                                                        </>
                                                    )}

                                                    {couponError[item.id] && (
                                                        <p className="text-[8px] text-red-500 mt-2 flex items-center gap-1">
                                                            <Info size={10} />
                                                            {couponError[item.id]}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        <section className="bg-[var(--website-surface,#FFFFFF)] border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_20%,white)] rounded-xl p-3.5 sm:p-4">
                            <SectionHeading
                                icon={CreditCard}
                                title="Payment Method"
                                subtitle="Choose your preferred payment option"
                                right={
                                    <span className="text-[8px] text-[#47745A] font-semibold flex items-center gap-1">
                                        <ShieldCheck size={11} /> Secure
                                    </span>
                                }
                            />

                            <button
                                type="button"
                                onClick={() => setShowPaymentMethods(true)}
                                className="w-full mt-3 flex items-center gap-2.5 border border-gray-200 hover:border-[var(--website-secondary,#B89559)] rounded-lg p-2.5 transition text-left"
                            >
                                <div className="w-8 h-8 rounded-lg bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_13%,transparent)] flex items-center justify-center text-[var(--website-primary,#51232D)]">
                                    {currentPayment?.icon &&
                                        React.createElement(currentPayment.icon, { size: 16 })}
                                </div>

                                <div className="flex-1">
                                    <p className="text-[10px] font-bold text-[var(--website-text,#35151D)]">
                                        {currentPayment?.name || 'Payment Method'}
                                    </p>

                                    <p className="text-[8px] text-gray-400 mt-0.5">
                                        {currentPayment?.description}
                                    </p>
                                </div>

                                <span className="text-[8px] font-bold text-[var(--website-primary,#51232D)]">
                                    Change
                                </span>

                                <ChevronRight size={14} className="text-gray-400" />
                            </button>

                            {productBreakdown.some(item => item.coupon) && (
                                <p className="mt-2 text-[8px] text-[#7B8B7B] flex items-center gap-1.5">
                                    <Info size={10} />
                                    Payment method must be supported by all applied coupons.
                                </p>
                            )}
                        </section>
                    </div>

                    <aside className="lg:sticky lg:top-4 space-y-3">
                        <div className="bg-[var(--website-surface,#FFFFFF)] border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_20%,white)] rounded-xl overflow-hidden">
                            <div className="p-3.5 sm:p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="text-[13px] font-extrabold text-[var(--website-text,#35151D)]">
                                            Order Summary
                                        </h2>
                                        <p className="text-[8px] text-gray-400 mt-0.5">
                                            Purchase details
                                        </p>
                                    </div>

                                    <div className="w-8 h-8 rounded-lg bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_13%,transparent)] flex items-center justify-center text-[var(--website-primary,#51232D)]">
                                        <PackageCheck size={16} />
                                    </div>
                                </div>

                                <div className="mt-3 space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                                    {productBreakdown.map(item => (
                                        <div key={item.id} className="border-b border-gray-100 pb-2.5 last:border-0">
                                            <div className="flex gap-2">
                                                <div className="w-9 h-9 rounded-md bg-[var(--website-background,#F8F5EF)] border border-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
                                                    {item.product_image ? (
                                                        <img
                                                            src={item.product_image}
                                                            alt={item.product_name}
                                                            className="w-full h-full object-contain p-1"
                                                        />
                                                    ) : (
                                                        <Gift size={15} className="text-[var(--website-primary,#51232D)]" />
                                                    )}
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <p className="text-[9px] font-bold leading-4 text-[var(--website-text,#35151D)] truncate">
                                                        {item.product_name}
                                                    </p>

                                                    <p className="text-[8px] text-gray-400 mt-0.5">
                                                        {formatPrice(item.amount, item.currency)} × {item.quantity}
                                                    </p>
                                                </div>

                                                <p className="text-[9px] font-bold whitespace-nowrap text-[var(--website-text,#35151D)]">
                                                    {formatPrice(item.itemSubtotal, item.currency)}
                                                </p>
                                            </div>

                                            {item.coupon && (
                                                <div className="mt-1.5 ml-11 flex justify-between items-center">
                                                    <span className="text-[8px] text-[#47745A] flex items-center gap-1">
                                                        <Tag size={9} /> {item.coupon.coupon_code}
                                                    </span>

                                                    <span className="text-[8px] font-bold text-[#47745A]">
                                                        -{formatPrice(item.discount, item.currency)}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                <div className="border-t border-gray-100 mt-2.5 pt-3 space-y-2">
                                    <div className="flex justify-between items-center">
                                        <span className="text-[9px] text-gray-500">
                                            Subtotal ({totalQuantity} items)
                                        </span>

                                        <span className="text-[9px] font-semibold text-[var(--website-text,#35151D)]">
                                            {formatPrice(subtotal, currencySymbol)}
                                        </span>
                                    </div>

                                    <div className="flex justify-between items-center">
                                        <span className="text-[9px] text-gray-500">
                                            Coupon Discount
                                        </span>

                                        <span className="text-[9px] font-bold text-[#47745A]">
                                            -{formatPrice(discount, currencySymbol)}
                                        </span>
                                    </div>

                                    <div className="flex justify-between items-center">
                                        <span className="text-[9px] text-gray-500">
                                            Delivery Charges
                                        </span>

                                        <span className="text-[9px] font-bold text-[#47745A]">
                                            FREE
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-3 pt-3 border-t border-dashed border-[color-mix(in_srgb,var(--website-secondary,#B89559)_35%,white)]">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-[10px] font-bold text-[var(--website-text,#35151D)]">
                                                Total Payable
                                            </p>
                                            <p className="text-[8px] text-gray-400 mt-0.5">
                                                Inclusive of discounts
                                            </p>
                                        </div>

                                        <p className="text-[19px] font-extrabold tracking-tight text-[var(--website-primary,#51232D)]">
                                            {formatPrice(payableAmount, currencySymbol)}
                                        </p>
                                    </div>

                                    {discount > 0 && (
                                        <div className="mt-2 bg-[#F1F7F1] border border-[#DCEBDD] rounded-md px-2.5 py-1.5 flex items-center justify-between">
                                            <span className="text-[8px] font-semibold text-[#47745A] flex items-center gap-1">
                                                <Percent size={10} /> Total Savings
                                            </span>

                                            <span className="text-[9px] font-extrabold text-[#47745A]">
                                                {formatPrice(discount, currencySymbol)}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={handlePayment}
                                    disabled={
                                        loading ||
                                        !checkoutItems.length ||
                                        (
                                            productBreakdown.some(item => item.coupon) &&
                                            !allowedPaymentMethods.length
                                        )
                                    }
                                    className="w-full mt-4 bg-[var(--website-primary,#51232D)] hover:opacity-90 text-white rounded-lg py-3 flex items-center justify-center gap-2 text-[10px] font-bold transition shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <>
                                            <LoaderCircle size={14} className="animate-spin" />
                                            Processing Payment...
                                        </>
                                    ) : (
                                        <>
                                            <Lock size={12} />
                                            Pay {formatPrice(payableAmount, currencySymbol)}
                                            <ArrowRight size={14} />
                                        </>
                                    )}
                                </button>

                                <div className="flex items-center justify-center gap-1 mt-2.5 text-[8px] text-gray-400">
                                    <ShieldCheck size={10} className="text-[#47745A]" />
                                    Secure payment powered by Razorpay
                                </div>
                            </div>

                            <div className="bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_8%,white)] border-t border-gray-100 px-3 py-2">
                                <div className="flex items-center justify-center gap-4 text-gray-400">
                                    <span className="flex items-center gap-1 text-[8px] font-semibold">
                                        <CreditCard size={11} /> Cards
                                    </span>
                                    <span className="flex items-center gap-1 text-[8px] font-semibold">
                                        <Smartphone size={11} /> UPI
                                    </span>
                                    <span className="flex items-center gap-1 text-[8px] font-semibold">
                                        <Wallet size={11} /> Banking
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-lg border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_20%,white)] bg-[color-mix(in_srgb,var(--website-surface,#FFFFFF)_75%,transparent)] p-2.5 flex items-center gap-2">
                            <Shield size={13} className="text-[var(--website-secondary,#B89559)] shrink-0" />
                            <p className="text-[8px] text-gray-500 leading-4">
                                Your transaction is securely processed through our payment partner.
                            </p>
                        </div>
                    </aside>
                </div>
            </section>

            {showPaymentMethods && (
                <div
                    className="fixed inset-0 z-50 bg-[#211719]/55 backdrop-blur-[2px] flex items-center justify-center p-3"
                    onClick={() => setShowPaymentMethods(false)}
                >
                    <div
                        className="bg-[var(--website-surface,#FFFFFF)] rounded-xl w-full max-w-[360px] p-4 shadow-2xl"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="font-bold text-[13px] text-[var(--website-text,#35151D)]">
                                    Payment Method
                                </h2>
                                <p className="text-[9px] text-gray-400 mt-0.5">
                                    Select your preferred option
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowPaymentMethods(false)}
                                className="w-7 h-7 rounded-md bg-[var(--website-background,#F8F5EF)] hover:opacity-80 flex items-center justify-center text-gray-500 transition"
                            >
                                <X size={13} />
                            </button>
                        </div>

                        <div className="space-y-1.5">
                            {PAYMENT_METHODS.map(method => {
                                const Icon = method.icon;
                                const selected = paymentMethod === method.value;
                                const allowed = allowedPaymentMethods.includes(method.value);

                                return (
                                    <button
                                        type="button"
                                        key={method.value}
                                        disabled={!allowed}
                                        onClick={() => {
                                            setPaymentMethod(method.value);
                                            setShowPaymentMethods(false);
                                        }}
                                        className={`w-full flex items-center gap-2.5 border rounded-lg p-2.5 text-left transition ${
                                            selected
                                                ? 'border-[var(--website-primary,#51232D)] bg-[color-mix(in_srgb,var(--website-primary,#51232D)_5%,transparent)]'
                                                : allowed
                                                    ? 'border-gray-100 hover:border-[var(--website-secondary,#B89559)]'
                                                    : 'border-gray-100 bg-gray-50 opacity-40 cursor-not-allowed'
                                        }`}
                                    >
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                                            selected
                                                ? 'bg-[var(--website-primary,#51232D)] text-white'
                                                : 'bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_13%,transparent)] text-[var(--website-primary,#51232D)]'
                                        }`}>
                                            <Icon size={15} />
                                        </div>

                                        <div className="flex-1">
                                            <p className="text-[10px] font-bold text-[var(--website-text,#35151D)]">
                                                {method.name}
                                            </p>

                                            <p className="text-[8px] text-gray-400 mt-0.5">
                                                {method.description}
                                            </p>

                                            {!allowed && (
                                                <p className="text-[8px] text-red-500 mt-0.5">
                                                    Not supported by applied coupon
                                                </p>
                                            )}
                                        </div>

                                        {selected && (
                                            <CircleCheck size={16} className="text-[var(--website-primary,#51232D)]" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowPaymentMethods(false)}
                            className="w-full mt-3 bg-[var(--website-primary,#51232D)] hover:opacity-90 text-white rounded-lg py-2.5 text-[10px] font-bold transition"
                        >
                            Confirm Payment Method
                        </button>
                    </div>
                </div>
            )}

            <AuthModal
                isOpen={isAuthOpen}
                onClose={() => setIsAuthOpen(false)}
                mode="login"
                onAuthSuccess={handleAuthSuccess}
            />
        </main>
    );
}
