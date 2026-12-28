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
    Mail,
    PackageCheck,
    TicketPercent,
    Sparkles,
} from "lucide-react";

import AuthModal from "../../components/AuthModal";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const WEBSITE_COLORS_API = `${API_URL}/api/website-colors`;

const DEFAULT_THEME = {
    primaryColor: "#51232D",
    secondaryColor: "#B89559",
    accentColor: "#DCC18F",
    backgroundColor: "#F8F5EF",
    surfaceColor: "#FFFFFF",
    textColor: "#35151D",
};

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

    if (/^(https?:\/\/|data:)/i.test(imagePath)) {
        return imagePath;
    }

    imagePath = imagePath.replace(/\\/g, "/");

    if (imagePath.startsWith("/")) return `${API_URL}${imagePath}`;
    if (imagePath.startsWith("uploads/")) return `${API_URL}/${imagePath}`;
    if (imagePath.startsWith("products/")) {
        return `${API_URL}/uploads/${imagePath}`;
    }

    return `${API_URL}/uploads/products/${imagePath}`;
};

const getProductImage = (images) => {
    if (Array.isArray(images)) {
        return getImageUrl(images[0]);
    }

    if (typeof images === "string") {
        try {
            const parsed = JSON.parse(images);

            if (Array.isArray(parsed)) {
                return getImageUrl(parsed[0]);
            }

            return getImageUrl(parsed);
        } catch {
            return getImageUrl(images);
        }
    }

    return getImageUrl(images);
};

const getTextList = (value) => {
    if (!value) return [];

    if (Array.isArray(value)) {
        return value
            .map((item) => {
                if (typeof item === "string") return item;

                if (typeof item === "object" && item !== null) {
                    return (
                        item.text ||
                        item.description ||
                        item.name ||
                        item.value ||
                        ""
                    );
                }

                return String(item);
            })
            .map((item) => item.trim())
            .filter(Boolean);
    }

    if (typeof value === "object") {
        return Object.values(value)
            .map((item) =>
                typeof item === "object"
                    ? item.text || item.description || item.name || ""
                    : String(item)
            )
            .map((item) => item.trim())
            .filter(Boolean);
    }

    if (typeof value === "string") {
        return value
            .split(/\r?\n/)
            .map((item) => item.trim())
            .filter(Boolean);
    }

    return [];
};

const getMixedText = (value) => {
    if (value === null || value === undefined) return "";

    if (typeof value === "string" || typeof value === "number") {
        return String(value);
    }

    if (Array.isArray(value)) {
        return getTextList(value).join("\n");
    }

    if (typeof value === "object") {
        return (
            value.description ||
            value.message ||
            value.text ||
            value.value ||
            ""
        );
    }

    return "";
};

export default function ProductDetails({ product = {} }) {
    const minAmount = Number(product.min_price ?? 500);
    const maxAmount = Number(product.max_price ?? 50000);
    const currency = product.currency_symbol || "₹";

    const productName = product.name || "Gift Card";
    const brandName = product.brandName || productName;
    const productType = String(product.type || "online").toLowerCase();

    const image =
        getProductImage(product.images) ||
        getImageUrl(product.brand_logo);

    const brandLogo = getImageUrl(product.brand_logo);

    const brandDescription =
        product.description ||
        `Discover a thoughtful gifting experience with ${brandName}. Choose your preferred gift card value and share it with someone special.`;

    const validity =
        product.validity || "Validity details are not available.";

    const howToUse = useMemo(
        () => getTextList(product.howToUse),
        [product.howToUse]
    );

    const termsAndConditions = useMemo(
        () => getTextList(product.termsAndConditions),
        [product.termsAndConditions]
    );

    const offerShortDescription = getMixedText(product.offer_short_desc);
    const couponDescription = getMixedText(product.couponcode_desc);

    const [theme, setTheme] = useState(DEFAULT_THEME);

    const [amount, setAmount] = useState(
        minAmount <= 1000 && maxAmount >= 1000 ? 1000 : minAmount
    );

    const [quantity, setQuantity] = useState(1);
    const [purchaseType, setPurchaseType] = useState("self");
    const [copied, setCopied] = useState(false);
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

    const loadWebsiteColors = async () => {
        try {
            const response = await fetch(WEBSITE_COLORS_API, {
                method: "GET",
                headers: { Accept: "application/json" },
                cache: "no-store",
            });

            if (!response.ok) {
                throw new Error("Unable to load website colors.");
            }

            const result = await response.json();

            const settings =
                result?.data?.settings ||
                result?.data?.websiteColors ||
                result?.settings ||
                result?.websiteColors ||
                result?.data ||
                result ||
                {};

            const updatedTheme = {
                primaryColor:
                    settings.primaryColor || DEFAULT_THEME.primaryColor,
                secondaryColor:
                    settings.secondaryColor || DEFAULT_THEME.secondaryColor,
                accentColor:
                    settings.accentColor || DEFAULT_THEME.accentColor,
                backgroundColor:
                    settings.backgroundColor || DEFAULT_THEME.backgroundColor,
                surfaceColor:
                    settings.surfaceColor || DEFAULT_THEME.surfaceColor,
                textColor: settings.textColor || DEFAULT_THEME.textColor,
            };

            setTheme(updatedTheme);

            const root = document.documentElement;

            root.style.setProperty(
                "--website-primary",
                updatedTheme.primaryColor
            );
            root.style.setProperty(
                "--website-secondary",
                updatedTheme.secondaryColor
            );
            root.style.setProperty(
                "--website-accent",
                updatedTheme.accentColor
            );
            root.style.setProperty(
                "--website-background",
                updatedTheme.backgroundColor
            );
            root.style.setProperty(
                "--website-surface",
                updatedTheme.surfaceColor
            );
            root.style.setProperty(
                "--website-text",
                updatedTheme.textColor
            );
        } catch (error) {
            console.error("Website colors loading error:", error);
        }
    };

    useEffect(() => {
        loadWebsiteColors();

        const handleWebsiteColorsUpdated = () => {
            loadWebsiteColors();
        };

        window.addEventListener(
            "websiteColorsUpdated",
            handleWebsiteColorsUpdated
        );

        return () => {
            window.removeEventListener(
                "websiteColorsUpdated",
                handleWebsiteColorsUpdated
            );
        };
    }, []);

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
                headers: { Accept: "application/json" },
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
                headers: { Accept: "application/json" },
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

        const timer = setTimeout(() => setCopied(false), 1800);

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
        gift_details: purchaseType === "gift" ? { ...giftDetails } : null,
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
                    headers: { Accept: "application/json" },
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

    const copyCoupon = async () => {
        if (!couponDescription) return;

        try {
            await navigator.clipboard.writeText(couponDescription);
            setCopied(true);
        } catch {
            const textArea = document.createElement("textarea");
            textArea.value = couponDescription;
            document.body.appendChild(textArea);
            textArea.select();

            try {
                document.execCommand("copy");
                setCopied(true);
            } catch {
                alert("Unable to copy offer details.");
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

    const isOnline = productType === "online";
    const isOffline = productType === "offline";

    return (
        <main className="min-h-screen bg-[var(--website-background,#F8F5EF)] pb-28 text-[var(--website-text,#35151D)]">
            <div className="border-b border-[color-mix(in_srgb,var(--website-text,#35151D)_10%,transparent)] bg-[var(--website-surface,#FFFFFF)]">
                <div className="mx-auto flex max-w-[1260px] items-center gap-2 px-4 py-3 text-[12px] text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)] sm:px-6">
                    <a
                        href="/"
                        className="hover:text-[var(--website-primary,#51232D)]"
                    >
                        Home
                    </a>
                    <ChevronRight size={12} />
                    <a
                        href="/gift-cards"
                        className="hover:text-[var(--website-primary,#51232D)]"
                    >
                        Gift Cards
                    </a>
                    <ChevronRight size={12} />
                    <span className="max-w-[220px] truncate font-semibold text-[var(--website-primary,#51232D)]">
                        {productName}
                    </span>
                </div>
            </div>

            <section className="mx-auto max-w-[1260px] px-4 py-5 sm:px-6 sm:py-6">
                <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.02fr_0.98fr] lg:gap-7">
                    <div className="min-w-0">
                        <div className="overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--website-text,#35151D)_10%,transparent)] bg-[var(--website-surface,#FFFFFF)] shadow-sm">
                            <div className="relative overflow-hidden bg-[color-mix(in_srgb,var(--website-background,#F8F5EF)_75%,var(--website-surface,#FFFFFF))] px-4 py-5 sm:px-6 sm:py-6">
                                <div className="absolute -left-16 -top-16 h-40 w-40 rounded-full bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_15%,transparent)] blur-3xl" />
                                <div className="absolute -bottom-16 -right-12 h-40 w-40 rounded-full bg-[color-mix(in_srgb,var(--website-primary,#51232D)_8%,transparent)] blur-3xl" />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setWishlist((prev) => !prev)
                                    }
                                    className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--website-text,#35151D)_12%,transparent)] bg-[var(--website-surface,#FFFFFF)] text-[var(--website-primary,#51232D)] transition hover:bg-[var(--website-background,#F8F5EF)]"
                                    aria-label="Add to wishlist"
                                >
                                    <Heart
                                        size={15}
                                        fill={
                                            wishlist
                                                ? "var(--website-primary, #51232D)"
                                                : "none"
                                        }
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
                                        <div className="flex aspect-[1.5] w-full max-w-[340px] flex-col items-center justify-center rounded-xl bg-[linear-gradient(135deg,var(--website-primary,#51232D),var(--website-secondary,#B89559))] text-[var(--website-accent,#DCC18F)] shadow-xl">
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

                                <span className="absolute bottom-3 left-3 rounded-full border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] bg-[var(--website-surface,#FFFFFF)]/90 px-3 py-1 text-[9px] font-bold tracking-wider text-[var(--website-secondary,#B89559)]">
                                    DIGITAL GIFT CARD
                                </span>
                            </div>

                            <div className="px-4 py-5 text-center sm:px-6">
                                <div className="mx-auto mb-2 flex w-fit items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_15%,var(--website-background,#F8F5EF))] px-2.5 py-1 text-[9px] font-semibold text-[var(--website-primary,#51232D)]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--website-secondary,#B89559)]" />
                                    {product.status === "active"
                                        ? "Available"
                                        : product.status === "inactive"
                                          ? "Currently Unavailable"
                                          : "Gift Card"}
                                </div>

                                <h1 className="mx-auto max-w-lg font-serif text-xl font-semibold leading-snug text-[var(--website-primary,#51232D)] sm:text-2xl">
                                    {productName}
                                </h1>

                                {product.brandName && (
                                    <p className="mt-1 text-[11px] font-medium text-[var(--website-secondary,#B89559)]">
                                        {brandName}
                                    </p>
                                )}

                                <div className="mt-3 flex justify-center gap-5 text-[10px] text-[color-mix(in_srgb,var(--website-text,#35151D)_70%,transparent)]">
                                    {(isOnline || !isOffline) && (
                                        <span className="flex items-center gap-1.5">
                                            <Check
                                                size={13}
                                                className="text-[var(--website-secondary,#B89559)]"
                                            />
                                            Online
                                        </span>
                                    )}

                                    {(isOffline || !isOnline) && (
                                        <span className="flex items-center gap-1.5">
                                            <Check
                                                size={13}
                                                className="text-[var(--website-secondary,#B89559)]"
                                            />
                                            Offline
                                        </span>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowBrandDetails((prev) => !prev)
                                    }
                                    aria-expanded={showBrandDetails}
                                    className={`mx-auto mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[10px] font-semibold transition ${
                                        showBrandDetails
                                            ? "border-[var(--website-primary,#51232D)] bg-[var(--website-primary,#51232D)] text-white"
                                            : "border-[color-mix(in_srgb,var(--website-text,#35151D)_12%,transparent)] bg-[var(--website-background,#F8F5EF)] text-[var(--website-primary,#51232D)] hover:border-[var(--website-secondary,#B89559)]"
                                    }`}
                                >
                                    <Store size={13} />
                                    {showBrandDetails
                                        ? "Hide Brand Details"
                                        : "About the Brand"}
                                    <ChevronDown
                                        size={13}
                                        className={`transition-transform ${
                                            showBrandDetails ? "rotate-180" : ""
                                        }`}
                                    />
                                </button>

                                <div
                                    className={`grid text-left transition-all duration-300 ${
                                        showBrandDetails
                                            ? "mt-3 grid-rows-[1fr] opacity-100"
                                            : "mt-0 grid-rows-[0fr] opacity-0"
                                    }`}
                                >
                                    <div className="overflow-hidden">
                                        <div className="rounded-xl border border-[color-mix(in_srgb,var(--website-text,#35151D)_10%,transparent)] bg-[linear-gradient(135deg,var(--website-background,#F8F5EF),var(--website-surface,#FFFFFF))] p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_20%,var(--website-background,#F8F5EF))] text-[var(--website-secondary,#B89559)]">
                                                    <Store size={16} />
                                                </div>
                                                <div>
                                                    <p className="text-[12px] font-semibold text-[var(--website-primary,#51232D)]">
                                                        About {brandName}
                                                    </p>
                                                    <p className="text-[10px] text-[color-mix(in_srgb,var(--website-text,#35151D)_50%,transparent)]">
                                                        Brand information
                                                    </p>
                                                </div>
                                            </div>

                                            <p className="mt-3 whitespace-pre-line text-[14px] leading-6 text-[color-mix(in_srgb,var(--website-text,#35151D)_75%,transparent)]">
                                                {brandDescription}
                                            </p>

                                            {brandLogo && (
                                                <div className="mt-3 flex items-center gap-2 border-t border-[color-mix(in_srgb,var(--website-text,#35151D)_10%,transparent)] pt-3">
                                                    <img
                                                        src={brandLogo}
                                                        alt={brandName}
                                                        className="h-8 max-w-[90px] object-contain"
                                                    />
                                                    <span className="text-[10px] text-[color-mix(in_srgb,var(--website-text,#35151D)_50%,transparent)]">
                                                        Official brand
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="mx-auto mt-5 flex max-w-sm items-center gap-3 border-t border-[color-mix(in_srgb,var(--website-text,#35151D)_10%,transparent)] pt-4 text-left">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--website-background,#F8F5EF)] text-[var(--website-secondary,#B89559)]">
                                        <CalendarDays size={16} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-[var(--website-primary,#51232D)]">
                                            Validity
                                        </p>
                                        <p className="mt-0.5 text-[10px] text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)]">
                                            {validity}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-3 grid grid-cols-2 divide-x divide-[color-mix(in_srgb,var(--website-text,#35151D)_10%,transparent)] rounded-xl border border-[color-mix(in_srgb,var(--website-text,#35151D)_10%,transparent)] bg-[var(--website-surface,#FFFFFF)] p-2">
                            <button
                                type="button"
                                onClick={() => scrollTo("instructions")}
                                className="flex flex-col items-center justify-center gap-1.5 rounded-lg py-2 text-[9px] font-semibold text-[color-mix(in_srgb,var(--website-text,#35151D)_75%,transparent)] hover:bg-[var(--website-background,#F8F5EF)] sm:flex-row sm:text-[10px]"
                            >
                                <ListChecks
                                    size={16}
                                    className="text-[var(--website-secondary,#B89559)]"
                                />
                                Terms & Conditions
                            </button>

                            <button
                                type="button"
                                onClick={() => scrollTo("how-to-use")}
                                className="flex flex-col items-center justify-center gap-1.5 rounded-lg py-2 text-[9px] font-semibold text-[color-mix(in_srgb,var(--website-text,#35151D)_75%,transparent)] hover:bg-[var(--website-background,#F8F5EF)] sm:flex-row sm:text-[10px]"
                            >
                                <Gift
                                    size={16}
                                    className="text-[var(--website-secondary,#B89559)]"
                                />
                                How to Use
                            </button>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center gap-3 rounded-xl border border-[color-mix(in_srgb,var(--website-text,#35151D)_10%,transparent)] bg-[var(--website-surface,#FFFFFF)] p-3.5">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--website-background,#F8F5EF)] text-[var(--website-secondary,#B89559)]">
                                <Gift size={19} />
                            </div>

                            <div>
                                <h2 className="text-xs font-bold text-[var(--website-primary,#51232D)]">
                                    Digital Gift Card
                                </h2>
                                <p className="mt-1 text-[10px] text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)]">
                                    Instant delivery through Email / SMS
                                </p>
                            </div>

                            <div className="ml-auto flex items-center gap-1 text-[9px] font-semibold text-[var(--website-secondary,#B89559)]">
                                <ShieldCheck size={14} />
                                Secure
                            </div>
                        </div>

                        <div className="rounded-xl border border-[color-mix(in_srgb,var(--website-text,#35151D)_10%,transparent)] bg-[var(--website-surface,#FFFFFF)] p-4 shadow-sm sm:p-5">
                            <div className="mb-3 flex items-center justify-between">
                                <h2 className="text-xs font-bold text-[var(--website-primary,#51232D)]">
                                    Select Gift Card Value
                                </h2>
                                <span className="text-[9px] font-bold tracking-wider text-[var(--website-secondary,#B89559)]">
                                    CUSTOM VALUE
                                </span>
                            </div>

                            <p className="mb-3 text-[10px] text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)]">
                                Enter between {formatPrice(minAmount)} and{" "}
                                {formatPrice(maxAmount)}
                            </p>

                            <div className="flex items-center rounded-lg border border-[color-mix(in_srgb,var(--website-text,#35151D)_15%,transparent)] bg-[var(--website-background,#F8F5EF)] px-3 focus-within:border-[var(--website-secondary,#B89559)]">
                                <span className="text-sm font-bold text-[var(--website-primary,#51232D)]">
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

                        {(offerShortDescription || couponDescription) && (
                            <div className="overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--website-text,#35151D)_12%,transparent)] bg-[var(--website-surface,#FFFFFF)] shadow-sm">
                                <div className="relative overflow-hidden bg-[linear-gradient(110deg,var(--website-primary,#51232D),var(--website-secondary,#B89559))] px-3.5 py-3 text-white">
                                    <div className="absolute -right-5 -top-8 h-24 w-24 rounded-full border border-white/10" />

                                    <div className="relative flex items-center gap-2.5">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-[var(--website-accent,#DCC18F)]">
                                            <TicketPercent size={18} />
                                        </div>
                                        <div>
                                            <h2 className="text-xs font-bold">
                                                Exclusive Offers
                                            </h2>
                                            <p className="mt-0.5 text-[9px] text-white/70">
                                                Special benefits on your gift
                                                card
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3 p-3">
                                    {offerShortDescription && (
                                        <div className="rounded-lg border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] bg-[var(--website-background,#F8F5EF)] p-3">
                                            <div className="mb-2 flex items-center gap-2">
                                                <Sparkles
                                                    size={14}
                                                    className="text-[var(--website-secondary,#B89559)]"
                                                />
                                                <h3 className="text-[11px] font-bold text-[var(--website-primary,#51232D)]">
                                                    Offer Details
                                                </h3>
                                            </div>

                                            <p className="whitespace-pre-line text-[12px] leading-5 text-[color-mix(in_srgb,var(--website-text,#35151D)_75%,transparent)]">
                                                {offerShortDescription}
                                            </p>
                                        </div>
                                    )}

                                    {couponDescription && (
                                        <div className="rounded-lg border border-dashed border-[var(--website-secondary,#B89559)] bg-[var(--website-background,#F8F5EF)] p-3">
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <TicketPercent
                                                        size={14}
                                                        className="text-[var(--website-secondary,#B89559)]"
                                                    />
                                                    <p className="text-[10px] font-bold text-[var(--website-primary,#51232D)]">
                                                        Coupon / Offer Code
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={copyCoupon}
                                                    className="flex shrink-0 items-center gap-1 rounded-md bg-[var(--website-primary,#51232D)] px-2.5 py-1.5 text-[9px] font-bold text-white transition hover:opacity-90"
                                                >
                                                    {copied ? (
                                                        <>
                                                            <Check size={11} />
                                                            COPIED
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Copy size={11} />
                                                            COPY
                                                        </>
                                                    )}
                                                </button>
                                            </div>

                                            <p className="mt-2 whitespace-pre-line break-words text-[12px] leading-5 text-[color-mix(in_srgb,var(--website-text,#35151D)_75%,transparent)]">
                                                {couponDescription}
                                            </p>
                                        </div>
                                    )}

                                    <div className="flex items-start gap-1.5 rounded-md bg-[var(--website-background,#F8F5EF)] px-2.5 py-2">
                                        <ShieldCheck
                                            size={11}
                                            className="mt-0.5 shrink-0 text-[var(--website-secondary,#B89559)]"
                                        />
                                        <p className="text-[8px] leading-3.5 text-[color-mix(in_srgb,var(--website-text,#35151D)_65%,transparent)]">
                                            Offers are subject to applicable
                                            terms, payment eligibility and
                                            availability.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="rounded-xl border border-[color-mix(in_srgb,var(--website-text,#35151D)_10%,transparent)] bg-[var(--website-surface,#FFFFFF)] p-4 shadow-sm sm:p-5">
                            <h2 className="mb-3 text-xs font-bold text-[var(--website-primary,#51232D)]">
                                Who is this gift for?
                            </h2>

                            <div className="grid grid-cols-2 gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => setPurchaseType("self")}
                                    className={`rounded-lg border p-3 text-left transition ${
                                        purchaseType === "self"
                                            ? "border-[var(--website-secondary,#B89559)] bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_12%,var(--website-surface,#FFFFFF))]"
                                            : "border-[color-mix(in_srgb,var(--website-text,#35151D)_12%,transparent)]"
                                    }`}
                                >
                                    <UserRound
                                        size={19}
                                        className="mb-2 text-[var(--website-secondary,#B89559)]"
                                    />
                                    <h3 className="text-[14px] font-bold text-[var(--website-primary,#51232D)]">
                                        For Myself
                                    </h3>
                                    <p className="mt-1 text-[9px] text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)]">
                                        Buy for personal use
                                    </p>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setPurchaseType("gift")}
                                    className={`rounded-lg border p-3 text-left transition ${
                                        purchaseType === "gift"
                                            ? "border-[var(--website-secondary,#B89559)] bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_12%,var(--website-surface,#FFFFFF))]"
                                            : "border-[color-mix(in_srgb,var(--website-text,#35151D)_12%,transparent)]"
                                    }`}
                                >
                                    <Gift
                                        size={19}
                                        className="mb-2 text-[var(--website-secondary,#B89559)]"
                                    />
                                    <h3 className="text-[14px] font-bold text-[var(--website-primary,#51232D)]">
                                        Buy as a Gift
                                    </h3>
                                    <p className="mt-1 text-[9px] text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)]">
                                        Send to someone special
                                    </p>
                                </button>
                            </div>

                            {purchaseType === "gift" && (
                                <div className="mt-3">
                                    <div className="mb-1.5 flex items-center justify-between">
                                        <label className="text-[10px] font-semibold text-[color-mix(in_srgb,var(--website-text,#35151D)_75%,transparent)]">
                                            Recipient Email
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setPendingAction(null);
                                                setShowPersonalize(true);
                                            }}
                                            className="flex items-center gap-1 text-[9px] font-bold text-[var(--website-secondary,#B89559)]"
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
                                        className="h-10 w-full rounded-lg border border-[color-mix(in_srgb,var(--website-text,#35151D)_15%,transparent)] bg-[var(--website-background,#F8F5EF)] px-3 text-[14px] outline-none focus:border-[var(--website-secondary,#B89559)]"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-2 px-1 text-[10px] text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)]">
                            <ShieldCheck
                                size={15}
                                className="text-[var(--website-secondary,#B89559)]"
                            />
                            Secure checkout · Trusted gifting experience
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-[1260px] space-y-3 px-4 pb-6 sm:px-6">
                <div
                    id="instructions"
                    className="scroll-mt-6 rounded-xl border border-[color-mix(in_srgb,var(--website-text,#35151D)_10%,transparent)] bg-[var(--website-surface,#FFFFFF)] p-4 sm:p-5"
                >
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--website-background,#F8F5EF)] text-[var(--website-secondary,#B89559)]">
                            <ListChecks size={18} />
                        </div>
                        <div>
                            <h2 className="text-sm font-bold text-[var(--website-primary,#51232D)]">
                                Terms & Conditions
                            </h2>
                            <p className="mt-0.5 text-[10px] text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)]">
                                Important information about your gift card
                            </p>
                        </div>
                    </div>

                    {termsAndConditions.length > 0 ? (
                        <ul className="mt-4 space-y-3">
                            {termsAndConditions.map((item, index) => (
                                <li
                                    key={index}
                                    className="flex items-start gap-2.5 text-[14px] leading-6 text-[color-mix(in_srgb,var(--website-text,#35151D)_75%,transparent)]"
                                >
                                    <Check
                                        size={14}
                                        className="mt-1 shrink-0 text-[var(--website-secondary,#B89559)]"
                                    />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mt-4 text-[14px] leading-6 text-[color-mix(in_srgb,var(--website-text,#35151D)_75%,transparent)]">
                            This gift card is subject to the brand's applicable
                            terms and conditions. Please check the validity and
                            redemption conditions before use.
                        </p>
                    )}
                </div>

                <div
                    id="how-to-use"
                    className="scroll-mt-6 rounded-xl border border-[color-mix(in_srgb,var(--website-text,#35151D)_10%,transparent)] bg-[var(--website-surface,#FFFFFF)] p-4 sm:p-5"
                >
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--website-background,#F8F5EF)] text-[var(--website-secondary,#B89559)]">
                            <Gift size={18} />
                        </div>
                        <div>
                            <h2 className="text-sm font-bold text-[var(--website-primary,#51232D)]">
                                How to Use
                            </h2>
                            <p className="mt-0.5 text-[10px] text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)]">
                                Redeem your digital gift card
                            </p>
                        </div>
                    </div>

                    {howToUse.length > 0 ? (
                        <div className="mt-4 space-y-3">
                            {howToUse.map((item, index) => (
                                <div
                                    key={index}
                                    className="flex items-start gap-3"
                                >
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_20%,var(--website-background,#F8F5EF))] text-[10px] font-bold text-[var(--website-secondary,#B89559)]">
                                        {index + 1}
                                    </span>
                                    <p className="text-[14px] leading-6 text-[color-mix(in_srgb,var(--website-text,#35151D)_75%,transparent)]">
                                        {item}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="mt-4 grid gap-3 sm:grid-cols-3">
                            <div className="rounded-lg bg-[var(--website-background,#F8F5EF)] p-3">
                                <Mail
                                    size={18}
                                    className="mb-2 text-[var(--website-secondary,#B89559)]"
                                />
                                <p className="text-[14px] font-bold text-[var(--website-primary,#51232D)]">
                                    Receive
                                </p>
                                <p className="mt-1 text-[10px] leading-5 text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)]">
                                    Receive your digital gift card through the
                                    registered email.
                                </p>
                            </div>

                            <div className="rounded-lg bg-[var(--website-background,#F8F5EF)] p-3">
                                <PackageCheck
                                    size={18}
                                    className="mb-2 text-[var(--website-secondary,#B89559)]"
                                />
                                <p className="text-[14px] font-bold text-[var(--website-primary,#51232D)]">
                                    Open
                                </p>
                                <p className="mt-1 text-[10px] leading-5 text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)]">
                                    Open the gift card and check its redemption
                                    details.
                                </p>
                            </div>

                            <div className="rounded-lg bg-[var(--website-background,#F8F5EF)] p-3">
                                <Check
                                    size={18}
                                    className="mb-2 text-[var(--website-secondary,#B89559)]"
                                />
                                <p className="text-[14px] font-bold text-[var(--website-primary,#51232D)]">
                                    Redeem
                                </p>
                                <p className="mt-1 text-[10px] leading-5 text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)]">
                                    Use the gift card according to the brand's
                                    redemption instructions.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            <div className="fixed bottom-0 left-0 right-0 z-40 px-2.5 pb-2.5 sm:px-5">
                <div className="mx-auto flex max-w-[1260px] items-center justify-between gap-2 rounded-xl border border-[color-mix(in_srgb,var(--website-text,#35151D)_12%,transparent)] bg-[var(--website-surface,#FFFFFF)] px-3 py-2.5 shadow-lg sm:px-5 sm:py-3">
                    <div className="min-w-0">
                        <p className="text-[9px] uppercase tracking-wider text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)]">
                            Total Amount
                        </p>
                        <p className="mt-0.5 text-base font-bold text-[var(--website-primary,#51232D)] sm:text-xl">
                            {formatPrice((Number(amount) || 0) * quantity)}
                        </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                        <div className="flex items-center gap-2 rounded-lg bg-[var(--website-background,#F8F5EF)] px-2 py-2">
                            <button
                                type="button"
                                onClick={() =>
                                    setQuantity((prev) =>
                                        Math.max(1, prev - 1)
                                    )
                                }
                                disabled={quantity <= 1}
                                className="text-[var(--website-primary,#51232D)] disabled:opacity-30"
                                aria-label="Decrease quantity"
                            >
                                <Minus size={14} />
                            </button>

                            <span className="min-w-4 text-center text-[14px] font-bold">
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
                                className="text-[var(--website-primary,#51232D)] disabled:opacity-30"
                                aria-label="Increase quantity"
                            >
                                <Plus size={14} />
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={addToCart}
                            disabled={cartLoading || authChecking}
                            className="flex items-center gap-1.5 rounded-lg border border-[var(--website-primary,#51232D)] px-3 py-3 text-[10px] font-bold text-[var(--website-primary,#51232D)] transition hover:bg-[var(--website-background,#F8F5EF)] disabled:opacity-60 sm:px-4 sm:text-xs"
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
                            className="flex items-center gap-2 rounded-lg bg-[var(--website-primary,#51232D)] px-3 py-3 text-[10px] font-bold text-white transition hover:opacity-90 disabled:opacity-60 sm:px-6 sm:text-xs"
                        >
                            {checkoutLoading ? "Loading..." : "Checkout"}
                            <ArrowRight size={13} />
                        </button>
                    </div>
                </div>
            </div>

            {cartMessage && (
                <div className="fixed bottom-24 left-1/2 z-[55] flex max-w-[90vw] -translate-x-1/2 items-center gap-2 rounded-lg bg-[var(--website-primary,#51232D)] px-4 py-3 text-[14px] font-semibold text-white shadow-xl">
                    <Check
                        size={15}
                        className="shrink-0 text-[var(--website-accent,#DCC18F)]"
                    />
                    {cartMessage}
                </div>
            )}

            {showPersonalize && (
                <div
                    className="fixed inset-0 z-[70] flex items-center justify-center bg-[#211317]/60 p-3 backdrop-blur-sm"
                    onClick={closePersonalize}
                >
                    <div
                        className="relative w-full max-w-[390px] overflow-hidden rounded-xl bg-[var(--website-surface,#FFFFFF)] shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between bg-[var(--website-primary,#51232D)] px-5 py-4 text-white">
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
                                <label className="mb-1.5 block text-[10px] font-semibold text-[color-mix(in_srgb,var(--website-text,#35151D)_75%,transparent)]">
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
                                    className="h-10 w-full rounded-lg border border-[color-mix(in_srgb,var(--website-text,#35151D)_15%,transparent)] bg-transparent px-3 text-[14px] outline-none focus:border-[var(--website-secondary,#B89559)]"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-[10px] font-semibold text-[color-mix(in_srgb,var(--website-text,#35151D)_75%,transparent)]">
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
                                    className="h-10 w-full rounded-lg border border-[color-mix(in_srgb,var(--website-text,#35151D)_15%,transparent)] bg-transparent px-3 text-[14px] outline-none focus:border-[var(--website-secondary,#B89559)]"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-[10px] font-semibold text-[color-mix(in_srgb,var(--website-text,#35151D)_75%,transparent)]">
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
                                    className="w-full resize-none rounded-lg border border-[color-mix(in_srgb,var(--website-text,#35151D)_15%,transparent)] bg-transparent px-3 py-2.5 text-[14px] outline-none focus:border-[var(--website-secondary,#B89559)]"
                                />
                                <p className="mt-1 text-right text-[9px] text-[color-mix(in_srgb,var(--website-text,#35151D)_55%,transparent)]">
                                    {giftDetails.message.length}/250
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={savePersonalization}
                                disabled={cartLoading || checkoutLoading}
                                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--website-primary,#51232D)] text-[14px] font-bold text-white hover:opacity-90 disabled:opacity-60"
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