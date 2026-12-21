
"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import {
    ShoppingBag,
    X,
    Plus,
    Minus,
    Trash2,
    ArrowRight,
    Gift,
    ShoppingCart,
    PackageCheck,
} from "lucide-react";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export default function CartDropdown() {
    const [isOpen, setIsOpen] = useState(false);
    const [cartItems, setCartItems] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [updatingItem, setUpdatingItem] = useState(null);
    const [removingItem, setRemovingItem] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [authChecking, setAuthChecking] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    const dropdownRef = useRef(null);

    const verifySession = useCallback(async () => {
        try {
            const response = await fetch(`${API_URL}/api/auth/profile`, {
                method: "GET",
                credentials: "include",
                headers: {
                    Accept: "application/json",
                },
                cache: "no-store",
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok || !result.status) {
                setIsAuthenticated(false);
                setCartItems([]);
                return false;
            }

            const user =
                result.user ||
                result.data?.user ||
                result.profile ||
                result.data;

            const role = String(user?.role || "").toLowerCase();

            if (!["user", "customer"].includes(role)) {
                setIsAuthenticated(false);
                setCartItems([]);
                return false;
            }

            setIsAuthenticated(true);
            return true;
        } catch (error) {
            console.error("Authentication error:", error);
            setIsAuthenticated(false);
            setCartItems([]);
            return false;
        } finally {
            setAuthChecking(false);
        }
    }, []);

    const loadCart = useCallback(async () => {
        try {
            setIsLoading(true);
            setErrorMessage("");

            const authenticated = await verifySession();

            if (!authenticated) {
                setCartItems([]);
                return;
            }

            const response = await fetch(`${API_URL}/api/cart`, {
                method: "GET",
                credentials: "include",
                headers: {
                    Accept: "application/json",
                },
                cache: "no-store",
            });

            const result = await response.json().catch(() => ({}));

            if (response.status === 401 || response.status === 403) {
                setIsAuthenticated(false);
                setCartItems([]);
                return;
            }

            if (!response.ok || result.success === false || result.status === false) {
                throw new Error(result.message || "Unable to load cart.");
            }

            const items = result.data?.items || result.items || [];

            setCartItems(
                items.map((item) => ({
                    ...item,
                    id: item._id || item.id,
                    amount: Number(
                        item.price ??
                        item.denomination ??
                        item.amount ??
                        0
                    ),
                    price: Number(
                        item.price ??
                        item.denomination ??
                        item.amount ??
                        0
                    ),
                    product_name:
                        item.product_name ||
                        item.name ||
                        item.product?.name ||
                        "Gift Card",
                    product_image:
                        item.product_image ||
                        item.image ||
                        item.product?.image ||
                        "",
                    quantity: Number(item.quantity || 1),
                }))
            );
        } catch (error) {
            console.error("Cart loading error:", error);
            setErrorMessage(error.message || "Unable to load cart.");
        } finally {
            setIsLoading(false);
        }
    }, [verifySession]);

    useEffect(() => {
        loadCart();

        const handleCartUpdate = () => {
            loadCart();
        };

        const handleAuthChange = () => {
            setCartItems([]);
            loadCart();
        };

        const handleOutsideClick = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        };

        window.addEventListener("cartUpdated", handleCartUpdate);
        window.addEventListener("authChanged", handleAuthChange);
        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener("cartUpdated", handleCartUpdate);
            window.removeEventListener("authChanged", handleAuthChange);
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [loadCart]);

    const updateQuantity = async (id, quantity) => {
        if (
            quantity < 1 ||
            quantity > 10 ||
            updatingItem ||
            !isAuthenticated
        ) {
            return;
        }

        try {
            setUpdatingItem(id);

            const response = await fetch(
                `${API_URL}/api/cart/update/${id}`,
                {
                    method: "PUT",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json",
                    },
                    body: JSON.stringify({ quantity }),
                }
            );

            const result = await response.json().catch(() => ({}));

            if (response.status === 401 || response.status === 403) {
                setIsAuthenticated(false);
                setCartItems([]);
                return;
            }

            if (!response.ok || result.success === false || result.status === false) {
                throw new Error(result.message || "Unable to update quantity.");
            }

            await loadCart();
            window.dispatchEvent(new Event("cartUpdated"));
        } catch (error) {
            console.error("Cart quantity update error:", error);
            alert(error.message || "Unable to update quantity.");
        } finally {
            setUpdatingItem(null);
        }
    };

    const removeItem = async (id) => {
        if (!isAuthenticated || removingItem) return;

        try {
            setRemovingItem(id);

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

            if (response.status === 401 || response.status === 403) {
                setIsAuthenticated(false);
                setCartItems([]);
                return;
            }

            if (!response.ok || result.success === false || result.status === false) {
                throw new Error(result.message || "Unable to remove item.");
            }

            await loadCart();
            window.dispatchEvent(new Event("cartUpdated"));
        } catch (error) {
            console.error("Cart remove error:", error);
            alert(error.message || "Unable to remove item.");
        } finally {
            setRemovingItem(null);
        }
    };

    const handleCheckout = async () => {
        setIsLoading(true);

        const authenticated = await verifySession();

        setIsLoading(false);

        if (!authenticated) {
            setIsOpen(false);
            window.dispatchEvent(new Event("openAuthModal"));
            return;
        }

        if (!cartItems.length) return;

        window.location.href = "/checkout?type=cart";
    };

    const totalItems = cartItems.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );

    const subtotal = cartItems.reduce(
        (total, item) =>
            total +
            Number(item.amount || item.price || 0) *
                Number(item.quantity || 0),
        0
    );

    const currencyCode = cartItems[0]?.currency_code || "INR";

    const formatPrice = (price) => {
        try {
            return new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: currencyCode,
                maximumFractionDigits: 0,
            }).format(price);
        } catch {
            return `₹${Number(price || 0).toLocaleString("en-IN")}`;
        }
    };

    return (
        <div ref={dropdownRef} className="relative">
            <button
                type="button"
                onClick={() => setIsOpen((current) => !current)}
                aria-label="Shopping cart"
                aria-expanded={isOpen}
                className={`relative flex h-10 w-10 items-center justify-center rounded-full transition ${
                    isOpen
                        ? "bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_14%,transparent)] text-[var(--website-secondary,#B89559)]"
                        : "text-[var(--website-primary,#51232D)] hover:bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_12%,transparent)]"
                }`}
            >
                <ShoppingBag size={19} strokeWidth={1.7} />

                {totalItems > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[var(--website-secondary,#B89559)] px-1 text-[9px] font-semibold text-white">
                        {totalItems > 99 ? "99+" : totalItems}
                    </span>
                )}
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-[69] bg-black/35 backdrop-blur-[2px] md:hidden"
                        onClick={() => setIsOpen(false)}
                    />

                    <div className="absolute right-0 top-[calc(100%+14px)] z-[70] flex w-[390px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,white)] bg-[var(--website-surface,#FFFFFF)] shadow-[0_18px_55px_rgba(50,25,25,0.16)] animate-in fade-in slide-in-from-top-2 duration-200 max-md:fixed max-md:left-1/2 max-md:right-auto max-md:top-1/2 max-md:w-[calc(100vw-24px)] max-md:max-w-[390px] max-md:-translate-x-1/2 max-md:-translate-y-1/2 max-md:rounded-2xl max-md:max-h-[calc(100dvh-32px)]">

                        <div className="flex shrink-0 items-center justify-between border-b border-[color-mix(in_srgb,var(--website-secondary,#B89559)_18%,white)] px-5 py-4">
                            <div>
                                <h3 className="font-serif text-[19px] font-semibold text-[var(--website-primary,#51232D)]">
                                    Your Shopping Bag
                                </h3>
                                <p className="mt-1 text-[10px] text-[color-mix(in_srgb,var(--website-text,#35151D)_48%,white)]">
                                    {totalItems} {totalItems === 1 ? "item" : "items"} in your bag
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                aria-label="Close cart"
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_12%,white)] text-[var(--website-text,#35151D)] transition hover:bg-[var(--website-primary,#51232D)] hover:text-white"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {isLoading || authChecking ? (
                            <div className="px-6 py-12 text-center">
                                <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-[color-mix(in_srgb,var(--website-secondary,#B89559)_20%,white)] border-t-[var(--website-primary,#51232D)]" />
                                <p className="mt-3 text-[11px] text-[color-mix(in_srgb,var(--website-text,#35151D)_48%,white)]">
                                    Loading your bag...
                                </p>
                            </div>
                        ) : !isAuthenticated ? (
                            <div className="overflow-y-auto px-6 py-9 text-center">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_14%,white)] text-[var(--website-secondary,#B89559)]">
                                    <ShoppingCart size={27} strokeWidth={1.4} />
                                </div>

                                <h4 className="mt-4 font-serif text-[20px] text-[var(--website-primary,#51232D)]">
                                    Login to View Your Bag
                                </h4>

                                <p className="mx-auto mt-2 max-w-[230px] text-[11px] leading-5 text-[color-mix(in_srgb,var(--website-text,#35151D)_48%,white)]">
                                    Please login to access your shopping bag and continue checkout.
                                </p>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsOpen(false);
                                        window.dispatchEvent(new Event("openAuthModal"));
                                    }}
                                    className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--website-primary,#51232D)] px-5 text-[11px] font-semibold text-white transition hover:opacity-90"
                                >
                                    Login / Register
                                    <ArrowRight size={14} />
                                </button>
                            </div>
                        ) : errorMessage ? (
                            <div className="overflow-y-auto px-6 py-9 text-center">
                                <p className="text-[11px] text-red-600">
                                    {errorMessage}
                                </p>
                                <button
                                    type="button"
                                    onClick={loadCart}
                                    className="mt-4 rounded-lg bg-[var(--website-primary,#51232D)] px-5 py-2.5 text-[11px] font-semibold text-white transition hover:opacity-90"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : cartItems.length === 0 ? (
                            <div className="overflow-y-auto px-6 py-9 text-center">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_14%,white)] text-[var(--website-secondary,#B89559)]">
                                    <ShoppingCart size={27} strokeWidth={1.4} />
                                </div>

                                <h4 className="mt-4 font-serif text-[20px] text-[var(--website-primary,#51232D)]">
                                    Your bag is waiting
                                </h4>

                                <p className="mx-auto mt-2 max-w-[230px] text-[11px] leading-5 text-[color-mix(in_srgb,var(--website-text,#35151D)_48%,white)]">
                                    Looks like you haven't added anything yet. Find something special to make someone's day.
                                </p>

                                <Link
                                    href="/gift-cards"
                                    onClick={() => setIsOpen(false)}
                                    className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--website-primary,#51232D)] px-5 text-[11px] font-semibold text-white transition hover:opacity-90"
                                >
                                    Explore Gifts
                                    <ArrowRight size={14} />
                                </Link>
                            </div>
                        ) : (
                            <>
                                <div className="max-h-[340px] flex-1 space-y-4 overflow-y-auto p-5 max-md:max-h-[min(42dvh,340px)]">
                                    {cartItems.map((item) => {
                                        const price = Number(item.amount || item.price || 0);
                                        const name = item.product_name || item.name;
                                        const image = item.product_image || item.image;

                                        return (
                                            <div
                                                key={item.id}
                                                className="flex gap-3 border-b border-[color-mix(in_srgb,var(--website-secondary,#B89559)_18%,white)] pb-4 last:border-0 last:pb-0"
                                            >
                                                <div className="h-[82px] w-[72px] shrink-0 overflow-hidden rounded-lg bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_10%,white)]">
                                                    {image ? (
                                                        <img
                                                            src={image}
                                                            alt={name}
                                                            className="h-full w-full object-contain"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full items-center justify-center text-[var(--website-secondary,#B89559)]">
                                                            <Gift size={26} />
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="min-w-0">
                                                            <h4 className="line-clamp-2 text-[12px] font-semibold leading-5 text-[var(--website-primary,#51232D)]">
                                                                {name}
                                                            </h4>

                                                            <p className="mt-1 text-[10px] text-[color-mix(in_srgb,var(--website-text,#35151D)_48%,white)]">
                                                                {item.variant ||
                                                                    (item.purchase_type === "gift"
                                                                        ? "Digital Gift Card · Gift"
                                                                        : "Digital Gift Card · Personal")}
                                                            </p>

                                                            <p className="mt-1 text-[10px] text-[color-mix(in_srgb,var(--website-secondary,#B89559)_75%,var(--website-text,#35151D))]">
                                                                {formatPrice(price)} / item
                                                            </p>
                                                        </div>

                                                        <button
                                                            type="button"
                                                            onClick={() => removeItem(item.id)}
                                                            disabled={removingItem === item.id}
                                                            aria-label="Remove item"
                                                            className="shrink-0 text-[color-mix(in_srgb,var(--website-text,#35151D)_35%,white)] transition hover:text-red-600 disabled:opacity-40"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>

                                                    <div className="mt-3 flex items-center justify-between gap-2">
                                                        <div className="flex h-7 items-center rounded-md border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,white)]">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    updateQuantity(item.id, item.quantity - 1)
                                                                }
                                                                disabled={
                                                                    item.quantity <= 1 ||
                                                                    updatingItem === item.id
                                                                }
                                                                className="flex h-7 w-7 items-center justify-center text-[var(--website-text,#35151D)] disabled:opacity-30"
                                                            >
                                                                <Minus size={12} />
                                                            </button>

                                                            <span className="min-w-[25px] text-center text-[10px] font-semibold text-[var(--website-primary,#51232D)]">
                                                                {item.quantity}
                                                            </span>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    updateQuantity(item.id, item.quantity + 1)
                                                                }
                                                                disabled={
                                                                    item.quantity >= 10 ||
                                                                    updatingItem === item.id
                                                                }
                                                                className="flex h-7 w-7 items-center justify-center text-[var(--website-text,#35151D)] disabled:opacity-30"
                                                            >
                                                                <Plus size={12} />
                                                            </button>
                                                        </div>

                                                        <div className="text-right">
                                                            <p className="text-[12px] font-semibold text-[var(--website-primary,#51232D)]">
                                                                {formatPrice(price * item.quantity)}
                                                            </p>
                                                            <p className="mt-0.5 text-[9px] text-[color-mix(in_srgb,var(--website-text,#35151D)_42%,white)]">
                                                                Item total
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="shrink-0 border-t border-[color-mix(in_srgb,var(--website-secondary,#B89559)_20%,white)] bg-[var(--website-background,#F8F5EF)] p-5">
                                    <div className="mb-3 flex items-center justify-between text-[10px] text-[color-mix(in_srgb,var(--website-text,#35151D)_48%,white)]">
                                        <span className="flex items-center gap-1.5">
                                            <PackageCheck size={13} />
                                            Digital gift cards
                                        </span>
                                        <span>Instant delivery</span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className="text-[12px] font-medium text-[color-mix(in_srgb,var(--website-text,#35151D)_70%,white)]">
                                            Subtotal
                                        </span>
                                        <span className="text-[18px] font-semibold text-[var(--website-primary,#51232D)]">
                                            {formatPrice(subtotal)}
                                        </span>
                                    </div>

                                    <p className="mt-1 text-[10px] text-[color-mix(in_srgb,var(--website-text,#35151D)_42%,white)]">
                                        Shipping and taxes calculated at checkout.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={handleCheckout}
                                        disabled={isLoading || !cartItems.length}
                                        className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--website-primary,#51232D)] text-[10px] font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                                    >
                                        Checkout
                                        <ArrowRight size={13} />
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
