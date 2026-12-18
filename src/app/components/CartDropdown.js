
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
        document.addEventListener("touchstart", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener("cartUpdated", handleCartUpdate);
            window.removeEventListener("authChanged", handleAuthChange);
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("touchstart", handleOutsideClick);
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

    const formatPrice = (price) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: currencyCode,
            maximumFractionDigits: 0,
        }).format(price);

    return (
        <div ref={dropdownRef} className="relative">
            <button
                type="button"
                onClick={() => setIsOpen((current) => !current)}
                aria-label="Shopping cart"
                aria-expanded={isOpen}
                className={`relative flex h-10 w-10 items-center justify-center rounded-full transition ${
                    isOpen
                        ? "bg-[#f8f1eb] text-[#a77d55]"
                        : "text-[#51232d] hover:bg-[#f8f1eb]"
                }`}
            >
                <ShoppingBag size={19} strokeWidth={1.7} />

                {totalItems > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#b89559] px-1 text-[9px] font-semibold text-white">
                        {totalItems > 99 ? "99+" : totalItems}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 top-[calc(100%+14px)] z-[70] w-[calc(100vw-24px)] max-w-[390px] overflow-hidden rounded-xl border border-[#eee2d8] bg-white shadow-[0_18px_55px_rgba(50,25,25,0.16)] animate-in fade-in slide-in-from-top-2 duration-200 max-md:right-auto max-md:left-[-5px]">
                    <div className="flex items-center justify-between border-b border-[#f0e8e2] px-5 py-4">
                        <div>
                            <h3 className="font-serif text-[19px] font-semibold text-[#51232d]">
                                Your Shopping Bag
                            </h3>
                            <p className="mt-1 text-[10px] text-[#998780]">
                                {totalItems} {totalItems === 1 ? "item" : "items"} in your bag
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f8f3ed] text-[#806e67] transition hover:bg-[#51232d] hover:text-white"
                        >
                            <X size={16} />
                        </button>
                    </div>

                    {isLoading || authChecking ? (
                        <div className="px-6 py-12 text-center">
                            <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-[#eee2d8] border-t-[#51232d]" />
                            <p className="mt-3 text-[11px] text-[#998780]">
                                Loading your bag...
                            </p>
                        </div>
                    ) : !isAuthenticated ? (
                        <div className="px-6 py-9 text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f8f3ed] text-[#95684d]">
                                <ShoppingCart size={27} strokeWidth={1.4} />
                            </div>

                            <h4 className="mt-4 font-serif text-[20px] text-[#51232d]">
                                Login to View Your Bag
                            </h4>

                            <p className="mx-auto mt-2 max-w-[230px] text-[11px] leading-5 text-[#998780]">
                                Please login to access your shopping bag and continue checkout.
                            </p>

                            <button
                                type="button"
                                onClick={() => {
                                    setIsOpen(false);
                                    window.dispatchEvent(new Event("openAuthModal"));
                                }}
                                className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#51232d] px-5 text-[11px] font-semibold text-white transition hover:bg-[#682f3b]"
                            >
                                Login / Register
                                <ArrowRight size={14} />
                            </button>
                        </div>
                    ) : errorMessage ? (
                        <div className="px-6 py-9 text-center">
                            <p className="text-[11px] text-red-600">
                                {errorMessage}
                            </p>
                            <button
                                type="button"
                                onClick={loadCart}
                                className="mt-4 rounded-lg bg-[#51232d] px-5 py-2.5 text-[11px] font-semibold text-white"
                            >
                                Try Again
                            </button>
                        </div>
                    ) : cartItems.length === 0 ? (
                        <div className="px-6 py-9 text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f8f3ed] text-[#95684d]">
                                <ShoppingCart size={27} strokeWidth={1.4} />
                            </div>

                            <h4 className="mt-4 font-serif text-[20px] text-[#51232d]">
                                Your bag is waiting
                            </h4>

                            <p className="mx-auto mt-2 max-w-[230px] text-[11px] leading-5 text-[#998780]">
                                Looks like you haven't added anything yet. Find something special to make someone's day.
                            </p>

                            <Link
                                href="/gift-cards"
                                onClick={() => setIsOpen(false)}
                                className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#51232d] px-5 text-[11px] font-semibold text-white transition hover:bg-[#682f3b]"
                            >
                                Explore Gifts
                                <ArrowRight size={14} />
                            </Link>
                        </div>
                    ) : (
                        <>
                            <div className="max-h-[340px] space-y-4 overflow-y-auto p-5">
                                {cartItems.map((item) => {
                                    const price = Number(item.amount || item.price || 0);
                                    const name = item.product_name || item.name;
                                    const image = item.product_image || item.image;

                                    return (
                                        <div
                                            key={item.id}
                                            className="flex gap-3 border-b border-[#f2ece7] pb-4 last:border-0 last:pb-0"
                                        >
                                            <div className="h-[82px] w-[72px] shrink-0 overflow-hidden rounded-lg bg-[#f8f3ed]">
                                                {image ? (
                                                    <img
                                                        src={image}
                                                        alt={name}
                                                        className="h-full w-full object-contain"
                                                    />
                                                ) : (
                                                    <div className="flex h-full items-center justify-center text-[#b18a68]">
                                                        <Gift size={26} />
                                                    </div>
                                                )}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="min-w-0">
                                                        <h4 className="line-clamp-2 text-[12px] font-semibold leading-5 text-[#51232d]">
                                                            {name}
                                                        </h4>

                                                        <p className="mt-1 text-[10px] text-[#998780]">
                                                            {item.variant ||
                                                                (item.purchase_type === "gift"
                                                                    ? "Digital Gift Card · Gift"
                                                                    : "Digital Gift Card · Personal")}
                                                        </p>

                                                        <p className="mt-1 text-[10px] text-[#a58b7b]">
                                                            {formatPrice(price)} / item
                                                        </p>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => removeItem(item.id)}
                                                        disabled={removingItem === item.id}
                                                        className="shrink-0 text-[#b2a29a] transition hover:text-red-600 disabled:opacity-40"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>

                                                <div className="mt-3 flex items-center justify-between gap-2">
                                                    <div className="flex h-7 items-center rounded-md border border-[#eee2d8]">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                updateQuantity(item.id, item.quantity - 1)
                                                            }
                                                            disabled={
                                                                item.quantity <= 1 ||
                                                                updatingItem === item.id
                                                            }
                                                            className="flex h-7 w-7 items-center justify-center text-[#806e67] disabled:opacity-30"
                                                        >
                                                            <Minus size={12} />
                                                        </button>

                                                        <span className="min-w-[25px] text-center text-[10px] font-semibold text-[#51232d]">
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
                                                            className="flex h-7 w-7 items-center justify-center text-[#806e67] disabled:opacity-30"
                                                        >
                                                            <Plus size={12} />
                                                        </button>
                                                    </div>

                                                    <div className="text-right">
                                                        <p className="text-[12px] font-semibold text-[#51232d]">
                                                            {formatPrice(price * item.quantity)}
                                                        </p>
                                                        <p className="mt-0.5 text-[9px] text-[#a3948c]">
                                                            Item total
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="border-t border-[#eee5df] bg-[#fffdfa] p-5">
                                <div className="mb-3 flex items-center justify-between text-[10px] text-[#998780]">
                                    <span className="flex items-center gap-1.5">
                                        <PackageCheck size={13} />
                                        Digital gift cards
                                    </span>
                                    <span>Instant delivery</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-[12px] font-medium text-[#806e67]">
                                        Subtotal
                                    </span>
                                    <span className="text-[18px] font-semibold text-[#51232d]">
                                        {formatPrice(subtotal)}
                                    </span>
                                </div>

                                <p className="mt-1 text-[10px] text-[#a3948c]">
                                    Shipping and taxes calculated at checkout.
                                </p>

                                <div className="mt-4 grid grid-cols-2 gap-2">
                                    {/* <Link
                                        href="/cart"
                                        onClick={() => setIsOpen(false)}
                                        className="flex h-10 items-center justify-center rounded-lg border border-[#51232d] text-[10px] font-semibold text-[#51232d] transition hover:bg-[#f8f1eb]"
                                    >
                                        View Cart
                                    </Link> */}

                                    <button
                                        type="button"
                                        onClick={handleCheckout}
                                        disabled={isLoading || !cartItems.length}
                                        className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[#51232d] text-[10px] font-semibold text-white transition hover:bg-[#682f3b] disabled:opacity-50"
                                    >
                                        Checkout
                                        <ArrowRight size={13} />
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
