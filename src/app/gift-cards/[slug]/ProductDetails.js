"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
    Gift,
    UserRound,
    Minus,
    Plus,
    ChevronRight,
    ChevronDown,
    CalendarDays,
    Copy,
    Check,
    ListChecks,
    Store,
    Heart,
    X,
    Pencil,
    ShieldCheck,
    ArrowRight,
    ShoppingCart,
    MapPin,
    Mail,
    PackageCheck,
    TicketPercent,
    Sparkles,
} from "lucide-react";

import AuthModal from "../../components/AuthModal";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getImageUrl = (value) => {
    if (!value) return "";

    let imagePath = "";

    if (typeof value === "string") {
        imagePath = value;
    } else if (typeof value === "object") {
        imagePath =
            value.url ||
            value.secure_url ||
            value.path ||
            value.filename ||
            value.image ||
            "";
    }

    if (!imagePath) return "";

    if (
        imagePath.startsWith("http://") ||
        imagePath.startsWith("https://") ||
        imagePath.startsWith("data:")
    ) {
        return imagePath;
    }

    imagePath = imagePath.replace(/\\/g, "/");

    if (imagePath.startsWith("/")) {
        return `${API_URL}${imagePath}`;
    }

    if (imagePath.startsWith("uploads/")) {
        return `${API_URL}/${imagePath}`;
    }

    if (imagePath.startsWith("products/")) {
        return `${API_URL}/uploads/${imagePath}`;
    }

    return `${API_URL}/uploads/products/${imagePath}`;
};

const getList = (value) => {
    if (Array.isArray(value)) {
        return value
            .map((item) =>
                typeof item === "object"
                    ? item.text || item.description || item.name || ""
                    : item
            )
            .filter(Boolean);
    }

    if (typeof value === "string" && value.trim()) {
        return value
            .split(/\r?\n/)
            .map((item) => item.trim())
            .filter(Boolean);
    }

    return [];
};

export default function ProductDetails({ product = {} }) {
    const minAmount = Number(product.min_price || 500);
    const maxAmount = Number(product.max_price || 50000);
    const currency = product.currency_symbol || "₹";

    const productName =
        product.name || "Joyalukkas Gold and Diamond E-Gift Card";

    const image =
        getImageUrl(product.images?.[0]) ||
        getImageUrl(product.brand_logo);

    const brandLogo = getImageUrl(product.brand_logo);

    const brandDescription =
        product.brand_description ||
        product.brand?.description ||
        product.description ||
        "Discover a beautiful gifting experience with this exclusive gift card. Choose your preferred value and share a thoughtful gift with someone special.";

    const instructions = useMemo(
        () =>
            getList(
                product.instructions ||
                product.terms_and_conditions ||
                product.terms
            ),
        [product]
    );

    const usageSteps = useMemo(
        () =>
            getList(
                product.how_to_use ||
                product.redemption_instructions ||
                product.redeem_instructions
            ),
        [product]
    );

    const storeLocations = useMemo(
        () =>
            getList(
                product.store_locator ||
                product.store_locations ||
                product.stores
            ),
        [product]
    );

    // Only show offers received from the API.
    const offers = useMemo(() => {
        const productOffers = Array.isArray(product.offers)
            ? product.offers
            : [];

        return productOffers.filter(
            (offer) =>
                offer &&
                (offer.code ||
                    offer.coupon_code ||
                    offer.title ||
                    offer.name ||
                    offer.description)
        );
    }, [product.offers]);

    const [amount, setAmount] = useState(
        minAmount <= 1000 && maxAmount >= 1000 ? 1000 : minAmount
    );

    const [quantity, setQuantity] = useState(1);
    const [purchaseType, setPurchaseType] = useState("self");
    const [copied, setCopied] = useState("");
    const [wishlist, setWishlist] = useState(false);

    const [showPersonalize, setShowPersonalize] = useState(false);
    const [showBrandDetails, setShowBrandDetails] = useState(false);

    const [cartItems, setCartItems] = useState([]);

    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [authMode, setAuthMode] = useState("login");
    const [authChecking, setAuthChecking] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    const [pendingCheckout, setPendingCheckout] = useState(null);
    const [pendingCartItem, setPendingCartItem] = useState(null);

    const [checkoutLoading, setCheckoutLoading] = useState(false);
    const [cartLoading, setCartLoading] = useState(false);
    const [pendingAction, setPendingAction] = useState(null);
    const [cartMessage, setCartMessage] = useState("");

    const [giftDetails, setGiftDetails] = useState({
        recipient: "",
        email: "",
        message: "",
    });

    const formatPrice = (value) =>
        `${currency}${Number(value || 0).toLocaleString("en-IN", {
            maximumFractionDigits: 0,
        })}`;

    const totalCartQuantity = cartItems.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );

    const totalCartAmount = cartItems.reduce(
        (total, item) =>
            total +
            Number(item.amount ?? item.price ?? 0) *
            Number(item.quantity || 0),
        0
    );

    const loadCart = async () => {
        try {
            const response = await fetch(`${API_URL}/api/cart`, {
                method: "GET",
                credentials: "include",
                headers: {
                    Accept: "application/json",
                },
                cache: "no-store",
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                if (response.status === 401) {
                    setCartItems([]);
                    setIsAuthenticated(false);
                    return false;
                }

                throw new Error(result.message || "Unable to load cart.");
            }

            const items = result.data?.items || result.items || [];

            setCartItems(
                items.map((item) => ({
                    ...item,
                    id: item._id || item.id,
                    amount: Number(item.price ?? item.amount ?? 0),
                    product_id:
                        item.product?._id ||
                        item.product ||
                        item.product_id,
                    product_name: item.name || item.product_name,
                    product_image: item.brand_logo || item.product_image,
                }))
            );

            return true;
        } catch (error) {
            console.error("Cart loading error:", error);
            setCartMessage(error.message || "Unable to load cart.");
            return false;
        }
    };

    const verifySession = async () => {
        try {
            const response = await fetch(`${API_URL}/api/auth/profile`, {
                method: "GET",
                credentials: "include",
                headers: {
                    Accept: "application/json",
                },
                cache: "no-store",
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok || !data.status) {
                setIsAuthenticated(false);
                setCartItems([]);
                return false;
            }

            const user =
                data.user ||
                data.data?.user ||
                data.profile ||
                data.data;

            const role = String(user?.role || "").toLowerCase();

            if (!["user", "customer"].includes(role)) {
                setIsAuthenticated(false);
                setCartItems([]);
                return false;
            }

            setIsAuthenticated(true);
            await loadCart();

            return true;
        } catch (error) {
            console.error("Authentication verification error:", error);
            setIsAuthenticated(false);
            setCartItems([]);
            return false;
        } finally {
            setAuthChecking(false);
        }
    };

    useEffect(() => {
        verifySession();

        const handleCartUpdated = () => loadCart();
        const handleAuthChanged = () => verifySession();

        window.addEventListener("cartUpdated", handleCartUpdated);
        window.addEventListener("authChanged", handleAuthChanged);

        return () => {
            window.removeEventListener("cartUpdated", handleCartUpdated);
            window.removeEventListener("authChanged", handleAuthChanged);
        };
    }, []);

    useEffect(() => {
        document.body.style.overflow =
            showPersonalize || isAuthOpen ? "hidden" : "";

        return () => {
            document.body.style.overflow = "";
        };
    }, [showPersonalize, isAuthOpen]);

    useEffect(() => {
        if (!cartMessage) return;

        const timer = setTimeout(() => setCartMessage(""), 3000);
        return () => clearTimeout(timer);
    }, [cartMessage]);

    useEffect(() => {
        if (!copied) return;

        const timer = setTimeout(() => setCopied(""), 1800);
        return () => clearTimeout(timer);
    }, [copied]);

    const updateAmount = (value) => {
        setAmount(value === "" ? "" : value);
    };

    const updateGiftDetail = (key, value) => {
        setGiftDetails((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    const validateProduct = (action = null) => {
        if (
            amount === "" ||
            !Number.isFinite(Number(amount)) ||
            Number(amount) < minAmount ||
            Number(amount) > maxAmount
        ) {
            alert(
                `Please enter an amount between ${formatPrice(minAmount)} and ${formatPrice(maxAmount)}`
            );
            return false;
        }

        if (Number(amount) <= 0) {
            alert("Please enter a valid gift card amount.");
            return false;
        }

        if (quantity < 1 || quantity > 10) {
            alert("Quantity must be between 1 and 10.");
            return false;
        }

        if (purchaseType === "gift") {
            const email = giftDetails.email.trim();

            if (!email || !EMAIL_REGEX.test(email)) {
                setPendingAction(action);
                setShowPersonalize(true);
                return false;
            }
        }

        return true;
    };

    const getCurrentItem = () => ({
        product_id: product._id || product.id,
        product_name: productName,
        product_image: image,
        amount: Number(amount),
        price: Number(amount),
        quantity: Number(quantity),
        currency,
        purchase_type: purchaseType,
        gift_details:
            purchaseType === "gift" ? { ...giftDetails } : null,
    });

    const saveCartItem = async (
        item,
        authenticated = isAuthenticated
    ) => {
        if (!authenticated) {
            setPendingCartItem(item);
            setAuthMode("login");
            setIsAuthOpen(true);
            return false;
        }

        if (!item.product_id) {
            alert("Product ID is missing. Please refresh the page.");
            return false;
        }

        setCartLoading(true);

        try {
            const response = await fetch(`${API_URL}/api/cart/add`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    productId: item.product_id,
                    quantity: item.quantity,
                    denomination: String(item.amount),
                    price: Number(item.amount),
                    purchase_type:
                        item.purchase_type === "self"
                            ? "personal"
                            : item.purchase_type,
                    variant: "",
                    gift_details: item.gift_details,
                }),
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                if (response.status === 401) {
                    setIsAuthenticated(false);
                    setPendingCartItem(item);
                    setAuthMode("login");
                    setIsAuthOpen(true);
                    return false;
                }

                throw new Error(
                    result.message || "Unable to add item to cart."
                );
            }

            await loadCart();
            window.dispatchEvent(new Event("cartUpdated"));

            setShowPersonalize(false);
            setPendingAction(null);
            setPendingCartItem(null);

            setCartMessage(
                result.message || "Gift card added to cart successfully!"
            );

            return true;
        } catch (error) {
            console.error("Add to cart error:", error);
            setCartMessage(error.message || "Unable to add item to cart.");
            return false;
        } finally {
            setCartLoading(false);
        }
    };

    const addToCart = async () => {
        if (cartLoading || authChecking) return;
        if (!validateProduct("cart")) return;

        const newItem = getCurrentItem();

        if (!isAuthenticated) {
            setPendingCartItem(newItem);
            setAuthMode("login");
            setIsAuthOpen(true);
            return;
        }

        await saveCartItem(newItem);
    };

    const updateCartQuantity = async (id, newQuantity) => {
        if (!isAuthenticated) {
            setAuthMode("login");
            setIsAuthOpen(true);
            return;
        }

        const updatedQuantity = Math.min(
            10,
            Math.max(1, Number(newQuantity))
        );

        try {
            const response = await fetch(
                `${API_URL}/api/cart/update/${id}`,
                {
                    method: "PUT",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json",
                    },
                    body: JSON.stringify({
                        quantity: updatedQuantity,
                    }),
                }
            );

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                if (response.status === 401) {
                    setIsAuthenticated(false);
                    setIsAuthOpen(true);
                    return;
                }

                throw new Error(
                    result.message || "Unable to update quantity."
                );
            }

            await loadCart();
            window.dispatchEvent(new Event("cartUpdated"));
        } catch (error) {
            console.error("Cart quantity error:", error);
            setCartMessage(error.message || "Unable to update quantity.");
        }
    };

    const removeCartItem = async (id) => {
        if (!isAuthenticated) {
            setAuthMode("login");
            setIsAuthOpen(true);
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/api/cart/remove/${id}`,
                {
                    method: "DELETE",
                    credentials: "include",
                    headers: {
                        Accept: "application/json",
                    },
                }
            );

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                if (response.status === 401) {
                    setIsAuthenticated(false);
                    setIsAuthOpen(true);
                    return;
                }

                throw new Error(
                    result.message || "Unable to remove item."
                );
            }

            await loadCart();
            window.dispatchEvent(new Event("cartUpdated"));
            setCartMessage("Item removed from cart.");
        } catch (error) {
            console.error("Remove cart item error:", error);
            setCartMessage(error.message || "Unable to remove item.");
        }
    };

    const continueCheckout = (
        checkoutData,
        authenticated = isAuthenticated
    ) => {
        if (!checkoutData || !authenticated) return;

        setCheckoutLoading(true);

        if (checkoutData.type === "single") {
            const item = checkoutData.items?.[0];

            if (!item?.product_id) {
                setCheckoutLoading(false);
                alert("Product ID is missing. Please refresh the page.");
                return;
            }

            const params = new URLSearchParams({
                type: "single",
                productId: String(item.product_id),
                qty: String(item.quantity),
                amount: String(item.amount),
            });

            window.location.href = `/checkout?${params.toString()}`;
            return;
        }

        window.location.href = "/checkout?type=cart";
    };

    const startCheckout = (checkoutData) => {
        if (checkoutLoading || authChecking) return;

        if (!isAuthenticated) {
            setPendingCheckout(checkoutData);
            setAuthMode("login");
            setIsAuthOpen(true);
            return;
        }

        continueCheckout(checkoutData);
    };

    const checkoutCurrentProduct = () => {
        if (checkoutLoading || authChecking) return;
        if (!validateProduct("checkout")) return;

        const item = getCurrentItem();

        if (!item.product_id) {
            alert("Product ID is missing. Please refresh the page.");
            return;
        }

        startCheckout({
            type: "single",
            items: [item],
            subtotal: item.amount * item.quantity,
            currency,
        });
    };

    const checkoutCart = () => {
        if (checkoutLoading || authChecking) return;

        if (!isAuthenticated) {
            setAuthMode("login");
            setIsAuthOpen(true);
            return;
        }

        if (!cartItems.length) {
            alert("Your cart is empty.");
            return;
        }

        startCheckout({
            type: "cart",
            items: cartItems,
            subtotal: totalCartAmount,
            currency: cartItems[0]?.currency || currency,
        });
    };

    const handleAuthSuccess = async ({ user } = {}) => {
        const role = String(user?.role || "").toLowerCase();

        if (!user || !["user", "customer"].includes(role)) {
            alert("Please login with a customer account.");
            return;
        }

        setIsAuthenticated(true);
        setAuthChecking(false);
        setIsAuthOpen(false);

        window.dispatchEvent(new Event("authChanged"));

        if (pendingCartItem) {
            const item = pendingCartItem;
            setPendingCartItem(null);
            await saveCartItem(item, true);
            return;
        }

        if (pendingCheckout) {
            const checkoutData = pendingCheckout;
            setPendingCheckout(null);
            continueCheckout(checkoutData, true);
            return;
        }

        await loadCart();
    };

    const savePersonalization = async () => {
        const email = giftDetails.email.trim();

        if (!email) {
            alert("Please enter recipient email.");
            return;
        }

        if (!EMAIL_REGEX.test(email)) {
            alert("Please enter a valid recipient email.");
            return;
        }

        const action = pendingAction;

        setShowPersonalize(false);
        setPendingAction(null);

        if (action === "cart") {
            const item = getCurrentItem();

            if (!isAuthenticated) {
                setPendingCartItem(item);
                setAuthMode("login");
                setIsAuthOpen(true);
                return;
            }

            await saveCartItem(item);
        } else if (action === "checkout") {
            const item = getCurrentItem();

            if (!item.product_id) {
                alert("Product ID is missing. Please refresh the page.");
                return;
            }

            startCheckout({
                type: "single",
                items: [item],
                subtotal: item.amount * item.quantity,
                currency,
            });
        }
    };

    const copyCoupon = async (code) => {
        if (!code) return;

        try {
            await navigator.clipboard.writeText(code);
            setCopied(code);
        } catch {
            const textArea = document.createElement("textarea");
            textArea.value = code;
            document.body.appendChild(textArea);
            textArea.select();

            try {
                document.execCommand("copy");
                setCopied(code);
            } catch {
                alert("Unable to copy coupon code.");
            }

            document.body.removeChild(textArea);
        }
    };

    const scrollTo = (id) => {
        document.getElementById(id)?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    };

    const closePersonalize = () => {
        setShowPersonalize(false);
        setPendingAction(null);
    };

    const getOfferCode = (offer) =>
        offer.code || offer.coupon_code || "";

    const getOfferTitle = (offer) =>
        offer.title || offer.name || "Special Offer";

    const getOfferDescription = (offer) =>
        offer.description ||
        offer.discount_description ||
        "";

    const getOfferDiscount = (offer) =>
        offer.discount ||
        (offer.discount_value
            ? `${offer.discount_value}${offer.discount_type === "percentage" ? "%" : ` ${currency}`} OFF`
            : "OFFER");

    return (
        <main className="min-h-screen bg-[#F8F5EF] pb-28 text-[#292326]">
            <div className="border-b border-[#EDE5DD] bg-white">
                <div className="mx-auto flex max-w-[1260px] items-center gap-2 px-4 py-3 text-[11px] text-[#81777A] sm:px-6">
                    <a href="/" className="hover:text-[#51232D]">
                        Home
                    </a>
                    <ChevronRight size={12} />
                    <a href="/gift-cards" className="hover:text-[#51232D]">
                        Gift Cards
                    </a>
                    <ChevronRight size={12} />
                    <span className="max-w-[220px] truncate font-semibold text-[#51232D]">
                        {productName}
                    </span>
                </div>
            </div>

            <section className="mx-auto max-w-[1260px] px-4 py-5 sm:px-6 sm:py-6">
                <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.02fr_0.98fr] lg:gap-7">
                    <div className="min-w-0">
                        <div className="overflow-hidden rounded-xl border border-[#EDE5DD] bg-white shadow-sm">
                            <div className="relative overflow-hidden bg-[#FBF9F5] px-4 py-5 sm:px-6 sm:py-6">
                                <div className="absolute -left-16 -top-16 h-40 w-40 rounded-full bg-[#B89559]/10 blur-3xl" />
                                <div className="absolute -bottom-16 -right-12 h-40 w-40 rounded-full bg-[#51232D]/5 blur-3xl" />

                                <button
                                    type="button"
                                    onClick={() => setWishlist((prev) => !prev)}
                                    className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-[#EDE5DD] bg-white text-[#51232D] transition hover:bg-[#FBF7F0]"
                                    aria-label="Add to wishlist"
                                >
                                    <Heart
                                        size={15}
                                        fill={wishlist ? "#51232D" : "none"}
                                    />
                                </button>

                                <div className="relative z-10 flex min-h-[225px] items-center justify-center sm:min-h-[280px]">
                                    {image ? (
                                        <img
                                            src={image}
                                            alt={productName}
                                            className="max-h-[260px] w-full max-w-[370px] object-contain sm:max-h-[285px]"
                                        />
                                    ) : (
                                        <div className="flex aspect-[1.5] w-full max-w-[340px] flex-col items-center justify-center rounded-xl bg-gradient-to-br from-[#51232D] to-[#7A3B45] text-[#E6C78F] shadow-xl">
                                            <Gift size={42} />
                                            <h2 className="mt-3 font-serif text-2xl">
                                                GIFT CARD
                                            </h2>
                                            <p className="mt-1 text-[10px] text-white/75">
                                                A Gift of Happiness
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <span className="absolute bottom-3 left-3 rounded-full border border-[#B89559]/20 bg-white/90 px-3 py-1 text-[9px] font-bold tracking-wider text-[#87663C]">
                                    DIGITAL GIFT CARD
                                </span>
                            </div>

                            <div className="px-4 py-5 text-center sm:px-6">
                                <div className="mx-auto mb-2 flex w-fit items-center gap-1.5 rounded-full bg-[#EAF2E9] px-2.5 py-1 text-[9px] font-semibold text-[#527A4F]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#5C9663]" />
                                    Available
                                </div>

                                <h1 className="mx-auto max-w-lg font-serif text-xl font-semibold leading-snug text-[#51232D] sm:text-2xl">
                                    {productName}
                                </h1>

                                <div className="mt-3 flex justify-center gap-5 text-[10px] text-[#65595B]">
                                    <span className="flex items-center gap-1.5">
                                        <Check size={13} className="text-[#B89559]" />
                                        Online
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <Check size={13} className="text-[#B89559]" />
                                        Offline
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowBrandDetails((prev) => !prev)
                                    }
                                    aria-expanded={showBrandDetails}
                                    className={`mx-auto mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[10px] font-semibold transition ${showBrandDetails
                                            ? "border-[#51232D] bg-[#51232D] text-white"
                                            : "border-[#E8D9D5] bg-[#FBF7F3] text-[#51232D] hover:border-[#B89559]"
                                        }`}
                                >
                                    <Store size={13} />
                                    {showBrandDetails
                                        ? "Hide Brand Details"
                                        : "About the Brand"}
                                    <ChevronDown
                                        size={13}
                                        className={`transition-transform ${showBrandDetails ? "rotate-180" : ""
                                            }`}
                                    />
                                </button>

                                <div
                                    className={`grid text-left transition-all duration-300 ${showBrandDetails
                                            ? "mt-3 grid-rows-[1fr] opacity-100"
                                            : "mt-0 grid-rows-[0fr] opacity-0"
                                        }`}
                                >
                                    <div className="overflow-hidden">
                                        <div className="rounded-xl border border-[#EAE1DA] bg-gradient-to-br from-[#FBF8F3] to-white p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F1E5D7] text-[#956D3C]">
                                                    <Store size={16} />
                                                </div>
                                                <div>
                                                    <p className="text-[12px] font-semibold text-[#51232D]">
                                                        About {productName}
                                                    </p>
                                                    <p className="text-[10px] text-[#998D8C]">
                                                        Brand information
                                                    </p>
                                                </div>
                                            </div>

                                            <p className="mt-3 text-[11px] leading-6 text-[#74696B]">
                                                {brandDescription}
                                            </p>

                                            {brandLogo && (
                                                <div className="mt-3 flex items-center gap-2 border-t border-[#EEE5DE] pt-3">
                                                    <img
                                                        src={brandLogo}
                                                        alt="Brand logo"
                                                        className="h-8 max-w-[90px] object-contain"
                                                    />
                                                    <span className="text-[10px] text-[#998D8C]">
                                                        Official brand
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="mx-auto mt-5 flex max-w-sm items-center gap-3 border-t border-[#F0EAE4] pt-4 text-left">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F8F5EF] text-[#B89559]">
                                        <CalendarDays size={16} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-[#51232D]">
                                            Validity
                                        </p>
                                        <p className="mt-0.5 text-[10px] text-[#81777A]">
                                            {product.validity ||
                                                "12 months from date of purchase"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-3 grid grid-cols-3 divide-x divide-[#EEE6DE] rounded-xl border border-[#EDE5DD] bg-white p-2">
                            <button
                                type="button"
                                onClick={() => scrollTo("instructions")}
                                className="flex flex-col items-center justify-center gap-1.5 rounded-lg py-2 text-[9px] font-semibold text-[#65595B] hover:bg-[#FBF9F5] sm:flex-row sm:text-[10px]"
                            >
                                <ListChecks size={16} className="text-[#B89559]" />
                                Instructions
                            </button>

                            <button
                                type="button"
                                onClick={() => scrollTo("how-to-use")}
                                className="flex flex-col items-center justify-center gap-1.5 rounded-lg py-2 text-[9px] font-semibold text-[#65595B] hover:bg-[#FBF9F5] sm:flex-row sm:text-[10px]"
                            >
                                <Gift size={16} className="text-[#B89559]" />
                                How to Use
                            </button>

                            <button
                                type="button"
                                onClick={() => scrollTo("store-locator")}
                                className="flex flex-col items-center justify-center gap-1.5 rounded-lg py-2 text-[9px] font-semibold text-[#65595B] hover:bg-[#FBF9F5] sm:flex-row sm:text-[10px]"
                            >
                                <Store size={16} className="text-[#B89559]" />
                                Store Locator
                            </button>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center gap-3 rounded-xl border border-[#EDE5DD] bg-white p-3.5">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F8F5EF] text-[#B89559]">
                                <Gift size={19} />
                            </div>
                            <div>
                                <h2 className="text-xs font-bold text-[#51232D]">
                                    Digital Gift Card
                                </h2>
                                <p className="mt-1 text-[10px] text-[#81777A]">
                                    Instant delivery through Email / SMS
                                </p>
                            </div>
                            <div className="ml-auto flex items-center gap-1 text-[9px] font-semibold text-[#64815F]">
                                <ShieldCheck size={14} />
                                Secure
                            </div>
                        </div>

                        <div className="rounded-xl border border-[#EDE5DD] bg-white p-4 shadow-sm sm:p-5">
                            <div className="mb-3 flex items-center justify-between">
                                <h2 className="text-xs font-bold text-[#51232D]">
                                    Select Gift Card Value
                                </h2>
                                <span className="text-[9px] font-bold tracking-wider text-[#B89559]">
                                    CUSTOM VALUE
                                </span>
                            </div>

                            <p className="mb-3 text-[10px] text-[#81777A]">
                                Enter between {formatPrice(minAmount)} and{" "}
                                {formatPrice(maxAmount)}
                            </p>

                            <div className="flex items-center rounded-lg border border-[#E6DDD5] bg-[#FBF9F5] px-3 focus-within:border-[#B89559]">
                                <span className="text-sm font-bold text-[#51232D]">
                                    {currency}
                                </span>
                                <input
                                    type="number"
                                    min={minAmount}
                                    max={maxAmount}
                                    value={amount}
                                    onChange={(e) =>
                                        updateAmount(e.target.value)
                                    }
                                    className="h-11 w-full bg-transparent px-3 text-sm font-semibold outline-none"
                                    placeholder="Enter amount"
                                />
                            </div>

                            {amount !== "" &&
                                (Number(amount) < minAmount ||
                                    Number(amount) > maxAmount) && (
                                    <p className="mt-2 text-[10px] text-red-500">
                                        Please enter a valid gift card amount.
                                    </p>
                                )}
                        </div>

                        {/* Offers: compact cards, two visible at a time with scrolling */}
                        {offers.length > 0 && (
                            <div className="overflow-hidden rounded-xl border border-[#E8DED5] bg-white shadow-sm">
                                <div className="relative overflow-hidden bg-gradient-to-r from-[#51232D] to-[#713C43] px-3.5 py-3 text-white">
                                    <div className="absolute -right-5 -top-8 h-24 w-24 rounded-full border border-white/10" />

                                    <div className="relative flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2.5">
                                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-[#E6C78F]">
                                                <TicketPercent size={18} />
                                            </div>
                                            <div>
                                                <h2 className="text-xs font-bold">
                                                    Exclusive Offers
                                                </h2>
                                                <p className="mt-0.5 text-[9px] text-white/70">
                                                    Extra savings on your gift card
                                                </p>
                                            </div>
                                        </div>

                                        <span className="flex shrink-0 items-center gap-1 rounded-full border border-[#DCC18F]/30 bg-[#DCC18F]/15 px-2 py-1 text-[8px] font-bold text-[#F1D9A8]">
                                            <Sparkles size={10} />
                                            {offers.length} OFFERS
                                        </span>
                                    </div>
                                </div>


                                <div className="p-3">
                                    <div className="mb-3 flex items-center justify-between">
                                        <p className="text-[10px] font-bold text-[#51232D]">
                                            Available Coupons
                                        </p>
                                        <p className="text-[9px] text-[#948889]">
                                            {offers.length} Available
                                        </p>
                                    </div>

                                    <div className="grid max-h-[260px] grid-cols-2 gap-2 overflow-y-auto pr-1 [scrollbar-color:#B89559_#F5EFE8] [scrollbar-width:thin]">
                                        {offers.map((offer, index) => {
                                            const code = getOfferCode(offer);
                                            const title = getOfferTitle(offer);
                                            const description = getOfferDescription(offer);
                                            const discount = getOfferDiscount(offer);

                                            return (
                                                <div
                                                    key={
                                                        offer._id ||
                                                        offer.id ||
                                                        code ||
                                                        `${title}-${index}`
                                                    }
                                                    className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-[#E9DFD5] bg-[#FCFAF7] transition hover:border-[#C7A36C]"
                                                >
                                                    <div className="flex items-center gap-2 border-b border-dashed border-[#DCCDBD] bg-[#F4EBDD] px-2.5 py-2">
                                                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white text-[#956D3C]">
                                                            <TicketPercent size={14} />
                                                        </div>

                                                        <div className="min-w-0 flex-1">
                                                            <p className="truncate text-[11px] font-extrabold text-[#51232D]">
                                                                {discount}
                                                            </p>
                                                            <p className="text-[8px] font-semibold text-[#956D3C]">
                                                                SPECIAL OFFER
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-1 flex-col p-2.5">
                                                        <div className="flex items-start justify-between gap-1">
                                                            <h3 className="line-clamp-2 min-h-[28px] text-[10px] font-bold leading-4 text-[#51232D]">
                                                                {title}
                                                            </h3>

                                                            <span className="shrink-0 rounded-full bg-[#EAF1E8] px-1 py-0.5 text-[7px] font-bold text-[#587A51]">
                                                                ACTIVE
                                                            </span>
                                                        </div>

                                                        {description && (
                                                            <p className="mt-1 line-clamp-2 min-h-[28px] text-[9px] leading-3.5 text-[#81777A]">
                                                                {description}
                                                            </p>
                                                        )}

                                                        <div className="mt-auto border-t border-[#EDE5DD] pt-2">
                                                            <p className="mb-1 text-[8px] font-semibold uppercase tracking-wider text-[#9A8C87]">
                                                                Coupon Code
                                                            </p>

                                                            <div className="flex min-w-0 items-center justify-between gap-1">
                                                                <span className="min-w-0 truncate text-[10px] font-extrabold tracking-wider text-[#51232D]">
                                                                    {code || "No code"}
                                                                </span>

                                                                {code && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => copyCoupon(code)}
                                                                        className={`flex shrink-0 items-center gap-1 rounded-md px-2 py-1.5 text-[8px] font-bold transition ${copied === code
                                                                                ? "bg-[#EAF1E8] text-[#527A4F]"
                                                                                : "bg-[#51232D] text-white hover:bg-[#3D1922]"
                                                                            }`}
                                                                    >
                                                                        {copied === code ? (
                                                                            <>
                                                                                <Check size={10} />
                                                                                COPIED
                                                                            </>
                                                                        ) : (
                                                                            <>
                                                                                <Copy size={10} />
                                                                                COPY
                                                                            </>
                                                                        )}
                                                                    </button>
                                                                )}
                                                            </div>

                                                            {offer.payment_method && (
                                                                <p className="mt-1.5 truncate text-[8px] text-[#96898A]">
                                                                    Payment: {offer.payment_method}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="mt-3 flex items-start gap-1.5 rounded-md bg-[#F8F5EF] px-2.5 py-2">
                                        <ShieldCheck
                                            size={11}
                                            className="mt-0.5 shrink-0 text-[#A47C40]"
                                        />
                                        <p className="text-[8px] leading-3.5 text-[#81777A]">
                                            Offers are subject to applicable terms, payment eligibility
                                            and availability.
                                        </p>
                                    </div>
                                </div>

                            </div>
                        )}

                        <div className="rounded-xl border border-[#EDE5DD] bg-white p-4 shadow-sm sm:p-5">
                            <h2 className="mb-3 text-xs font-bold text-[#51232D]">
                                Who is this gift for?
                            </h2>

                            <div className="grid grid-cols-2 gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => setPurchaseType("self")}
                                    className={`rounded-lg border p-3 text-left transition ${purchaseType === "self"
                                            ? "border-[#B89559] bg-[#FBF7F0]"
                                            : "border-[#EDE5DD]"
                                        }`}
                                >
                                    <UserRound
                                        size={19}
                                        className="mb-2 text-[#B89559]"
                                    />
                                    <h3 className="text-[11px] font-bold text-[#51232D]">
                                        For Myself
                                    </h3>
                                    <p className="mt-1 text-[9px] text-[#81777A]">
                                        Buy for personal use
                                    </p>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setPurchaseType("gift")}
                                    className={`rounded-lg border p-3 text-left transition ${purchaseType === "gift"
                                            ? "border-[#B89559] bg-[#FBF7F0]"
                                            : "border-[#EDE5DD]"
                                        }`}
                                >
                                    <Gift
                                        size={19}
                                        className="mb-2 text-[#B89559]"
                                    />
                                    <h3 className="text-[11px] font-bold text-[#51232D]">
                                        Buy as a Gift
                                    </h3>
                                    <p className="mt-1 text-[9px] text-[#81777A]">
                                        Send to someone special
                                    </p>
                                </button>
                            </div>

                            {purchaseType === "gift" && (
                                <div className="mt-3">
                                    <div className="mb-1.5 flex items-center justify-between">
                                        <label className="text-[10px] font-semibold text-[#65595B]">
                                            Recipient Email
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setPendingAction(null);
                                                setShowPersonalize(true);
                                            }}
                                            className="flex items-center gap-1 text-[9px] font-bold text-[#A47C40]"
                                        >
                                            <Pencil size={11} />
                                            Personalize
                                        </button>
                                    </div>

                                    <input
                                        type="email"
                                        value={giftDetails.email}
                                        onChange={(e) =>
                                            updateGiftDetail(
                                                "email",
                                                e.target.value
                                            )
                                        }
                                        placeholder="Enter recipient email"
                                        className="h-10 w-full rounded-lg border border-[#E6DDD5] bg-[#FBF9F5] px-3 text-[11px] outline-none focus:border-[#B89559]"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-2 px-1 text-[10px] text-[#81777A]">
                            <ShieldCheck size={15} className="text-[#B89559]" />
                            Secure checkout · Trusted gifting experience
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-[1260px] space-y-3 px-4 pb-6 sm:px-6">
                <div
                    id="instructions"
                    className="scroll-mt-6 rounded-xl border border-[#EDE5DD] bg-white p-4 sm:p-5"
                >
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F8F5EF] text-[#B89559]">
                            <ListChecks size={18} />
                        </div>
                        <div>
                            <h2 className="text-sm font-bold text-[#51232D]">
                                Instructions & Terms
                            </h2>
                            <p className="mt-0.5 text-[10px] text-[#81777A]">
                                Important information about your gift card
                            </p>
                        </div>
                    </div>

                    {instructions.length ? (
                        <ul className="mt-4 space-y-3">
                            {instructions.map((item, index) => (
                                <li
                                    key={index}
                                    className="flex items-start gap-2.5 text-[11px] leading-6 text-[#74696B]"
                                >
                                    <Check
                                        size={14}
                                        className="mt-1 shrink-0 text-[#B89559]"
                                    />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mt-4 text-[11px] leading-6 text-[#74696B]">
                            Please check the gift card validity and redemption
                            conditions before use. Gift cards are subject to
                            the brand's applicable terms and conditions.
                        </p>
                    )}
                </div>

                <div
                    id="how-to-use"
                    className="scroll-mt-6 rounded-xl border border-[#EDE5DD] bg-white p-4 sm:p-5"
                >
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F8F5EF] text-[#B89559]">
                            <Gift size={18} />
                        </div>
                        <div>
                            <h2 className="text-sm font-bold text-[#51232D]">
                                How to Use
                            </h2>
                            <p className="mt-0.5 text-[10px] text-[#81777A]">
                                Redeem your digital gift card
                            </p>
                        </div>
                    </div>

                    {usageSteps.length ? (
                        <div className="mt-4 space-y-3">
                            {usageSteps.map((item, index) => (
                                <div
                                    key={index}
                                    className="flex items-start gap-3"
                                >
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F3E9DA] text-[10px] font-bold text-[#87663C]">
                                        {index + 1}
                                    </span>
                                    <p className="text-[11px] leading-6 text-[#74696B]">
                                        {item}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="mt-4 grid gap-3 sm:grid-cols-3">
                            <div className="rounded-lg bg-[#FBF9F5] p-3">
                                <Mail
                                    size={18}
                                    className="mb-2 text-[#B89559]"
                                />
                                <p className="text-[11px] font-bold text-[#51232D]">
                                    Receive
                                </p>
                                <p className="mt-1 text-[10px] leading-5 text-[#81777A]">
                                    Receive your digital gift card through the
                                    registered email.
                                </p>
                            </div>

                            <div className="rounded-lg bg-[#FBF9F5] p-3">
                                <PackageCheck
                                    size={18}
                                    className="mb-2 text-[#B89559]"
                                />
                                <p className="text-[11px] font-bold text-[#51232D]">
                                    Open
                                </p>
                                <p className="mt-1 text-[10px] leading-5 text-[#81777A]">
                                    Open the gift card and check its redemption
                                    details.
                                </p>
                            </div>

                            <div className="rounded-lg bg-[#FBF9F5] p-3">
                                <Check
                                    size={18}
                                    className="mb-2 text-[#B89559]"
                                />
                                <p className="text-[11px] font-bold text-[#51232D]">
                                    Redeem
                                </p>
                                <p className="mt-1 text-[10px] leading-5 text-[#81777A]">
                                    Use the gift card according to the brand's
                                    redemption instructions.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                <div
                    id="store-locator"
                    className="scroll-mt-6 rounded-xl border border-[#EDE5DD] bg-white p-4 sm:p-5"
                >
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F8F5EF] text-[#B89559]">
                            <MapPin size={18} />
                        </div>
                        <div>
                            <h2 className="text-sm font-bold text-[#51232D]">
                                Store Locator
                            </h2>
                            <p className="mt-0.5 text-[10px] text-[#81777A]">
                                Find participating stores
                            </p>
                        </div>
                    </div>

                    {storeLocations.length ? (
                        <div className="mt-4 grid gap-2 sm:grid-cols-2">
                            {storeLocations.map((location, index) => (
                                <div
                                    key={index}
                                    className="flex items-start gap-2.5 rounded-lg border border-[#EEE6DE] bg-[#FBF9F5] p-3"
                                >
                                    <MapPin
                                        size={15}
                                        className="mt-0.5 shrink-0 text-[#B89559]"
                                    />
                                    <p className="text-[11px] leading-5 text-[#74696B]">
                                        {location}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="mt-4 text-[11px] leading-6 text-[#74696B]">
                            Please visit the official brand website to find
                            participating stores and available redemption
                            locations.
                        </p>
                    )}

                    {product.store_locator_url && (
                        <a
                            href={product.store_locator_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#51232D] px-4 py-2.5 text-[10px] font-bold text-white transition hover:bg-[#3D1922]"
                        >
                            Find a Store
                            <ArrowRight size={13} />
                        </a>
                    )}
                </div>
            </section>

            <div className="fixed bottom-0 left-0 right-0 z-40 px-2.5 pb-2.5 sm:px-5">
                <div className="mx-auto flex max-w-[1260px] items-center justify-between gap-2 rounded-xl border border-[#E8DED5] bg-white px-3 py-2.5 shadow-lg sm:px-5 sm:py-3">
                    <div className="min-w-0">
                        <p className="text-[9px] uppercase tracking-wider text-[#81777A]">
                            Total Amount
                        </p>
                        <p className="mt-0.5 text-base font-bold text-[#51232D] sm:text-xl">
                            {formatPrice((Number(amount) || 0) * quantity)}
                        </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                        <div className="flex items-center gap-2 rounded-lg bg-[#F8F5EF] px-2 py-2">
                            <button
                                type="button"
                                onClick={() =>
                                    setQuantity((prev) =>
                                        Math.max(1, prev - 1)
                                    )
                                }
                                disabled={quantity <= 1}
                                className="text-[#51232D] disabled:opacity-30"
                                aria-label="Decrease quantity"
                            >
                                <Minus size={14} />
                            </button>

                            <span className="min-w-4 text-center text-[11px] font-bold">
                                {quantity}
                            </span>

                            <button
                                type="button"
                                onClick={() =>
                                    setQuantity((prev) =>
                                        Math.min(10, prev + 1)
                                    )
                                }
                                disabled={quantity >= 10}
                                className="text-[#51232D] disabled:opacity-30"
                                aria-label="Increase quantity"
                            >
                                <Plus size={14} />
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={addToCart}
                            disabled={cartLoading || authChecking}
                            className="flex items-center gap-1.5 rounded-lg border border-[#51232D] px-3 py-3 text-[10px] font-bold text-[#51232D] transition hover:bg-[#FBF7F0] disabled:opacity-60 sm:px-4 sm:text-xs"
                        >
                            <ShoppingCart size={14} />
                            <span className="hidden sm:inline">
                                {cartLoading ? "Adding..." : "Add to Cart"}
                            </span>
                            <span className="sm:hidden">
                                {cartLoading ? "Adding..." : "Add"}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={checkoutCurrentProduct}
                            disabled={checkoutLoading || authChecking}
                            className="flex items-center gap-2 rounded-lg bg-[#51232D] px-3 py-3 text-[10px] font-bold text-white transition hover:bg-[#3D1922] disabled:opacity-60 sm:px-6 sm:text-xs"
                        >
                            {checkoutLoading ? "Loading..." : "Checkout"}
                            <ArrowRight size={13} />
                        </button>
                    </div>
                </div>
            </div>

            {cartMessage && (
                <div className="fixed bottom-24 left-1/2 z-[55] flex max-w-[90vw] -translate-x-1/2 items-center gap-2 rounded-lg bg-[#51232D] px-4 py-3 text-[11px] font-semibold text-white shadow-xl">
                    <Check size={15} className="shrink-0 text-[#D9B978]" />
                    {cartMessage}
                </div>
            )}

            {showPersonalize && (
                <div
                    className="fixed inset-0 z-[70] flex items-center justify-center bg-[#211317]/60 p-3 backdrop-blur-sm"
                    onClick={closePersonalize}
                >
                    <div
                        className="relative w-full max-w-[390px] overflow-hidden rounded-xl bg-white shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between bg-[#51232D] px-5 py-4 text-white">
                            <div>
                                <h2 className="font-serif text-xl font-semibold">
                                    Personalize Your Gift
                                </h2>
                                <p className="mt-1 text-[10px] text-white/65">
                                    Add a personal touch to your gift
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closePersonalize}
                                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10"
                                aria-label="Close personalization"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="space-y-3 p-5">
                            <div>
                                <label className="mb-1.5 block text-[10px] font-semibold text-[#65595B]">
                                    Recipient Name
                                </label>
                                <input
                                    type="text"
                                    value={giftDetails.recipient}
                                    onChange={(e) =>
                                        updateGiftDetail(
                                            "recipient",
                                            e.target.value
                                        )
                                    }
                                    placeholder="Enter recipient name"
                                    className="h-10 w-full rounded-lg border border-[#E8DED5] px-3 text-[11px] outline-none focus:border-[#B89559]"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-[10px] font-semibold text-[#65595B]">
                                    Recipient Email *
                                </label>
                                <input
                                    type="email"
                                    value={giftDetails.email}
                                    onChange={(e) =>
                                        updateGiftDetail(
                                            "email",
                                            e.target.value
                                        )
                                    }
                                    placeholder="Enter recipient email"
                                    className="h-10 w-full rounded-lg border border-[#E8DED5] px-3 text-[11px] outline-none focus:border-[#B89559]"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-[10px] font-semibold text-[#65595B]">
                                    Personal Message
                                </label>
                                <textarea
                                    rows={3}
                                    maxLength={250}
                                    value={giftDetails.message}
                                    onChange={(e) =>
                                        updateGiftDetail(
                                            "message",
                                            e.target.value
                                        )
                                    }
                                    placeholder="Write a lovely message..."
                                    className="w-full resize-none rounded-lg border border-[#E8DED5] px-3 py-2.5 text-[11px] outline-none focus:border-[#B89559]"
                                />
                                <p className="mt-1 text-right text-[9px] text-[#A09291]">
                                    {giftDetails.message.length}/250
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={savePersonalization}
                                disabled={cartLoading || checkoutLoading}
                                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#51232D] text-[11px] font-bold text-white hover:bg-[#3D1922] disabled:opacity-60"
                            >
                                Save Gift Details
                                <Check size={14} />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isAuthOpen && (
                <AuthModal
                    isOpen={isAuthOpen}
                    onClose={() => {
                        setIsAuthOpen(false);
                        setPendingCartItem(null);
                        setPendingCheckout(null);
                    }}
                    initialMode={authMode}
                    mode={authMode}
                    onAuthSuccess={handleAuthSuccess}
                />
            )}
        </main>
    );
}