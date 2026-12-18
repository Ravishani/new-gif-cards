
"use client";

import React, {
    useCallback,
    useEffect,
    useMemo,
    useState
} from "react";
import Link from "next/link";
import {
    Gift,
    Award,
    ShoppingBag,
    ChevronRight,
    CalendarDays,
    Hash,
    Clock3,
    CheckCircle2,
    XCircle,
    Loader2,
    Copy,
    Eye,
    EyeOff,
    RefreshCw,
    Package
} from "lucide-react";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "").replace(/\/api$/i, "");

const API_URL = `${API_BASE}/api`;

const getArray = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.orders)) return response.orders;
    if (Array.isArray(response?.data?.orders)) return response.data.orders;
    if (Array.isArray(response?.data?.data)) return response.data.data;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.results)) return response.results;

    return [];
};

const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "—";

    return parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

const formatPrice = (amount, currency = "INR") => {
    const currencyMap = {
        "₹": "INR",
        RS: "INR",
        "RS.": "INR",
        INR: "INR",
        "$": "USD",
        USD: "USD",
        "£": "GBP",
        GBP: "GBP",
        "€": "EUR",
        EUR: "EUR",
        "د.إ": "AED",
        AED: "AED"
    };

    const value = String(currency || "INR").trim();
    const code =
        currencyMap[value] ||
        currencyMap[value.toUpperCase()] ||
        "INR";

    const number = Number(amount ?? 0);
    const safeAmount = Number.isFinite(number) ? number : 0;

    try {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: code,
            maximumFractionDigits: 2
        }).format(safeAmount);
    } catch {
        return `₹${safeAmount.toLocaleString("en-IN")}`;
    }
};

const getBrandLogo = (item) => {
    const product =
        item?.product && typeof item.product === "object"
            ? item.product
            : {};

    const productDetails =
        item?.product_details && typeof item.product_details === "object"
            ? item.product_details
            : {};

    const productData =
        item?.product_data && typeof item.product_data === "object"
            ? item.product_data
            : {};

    const productSnapshot =
        item?.product_snapshot && typeof item.product_snapshot === "object"
            ? item.product_snapshot
            : {};

    const giftProduct =
        item?.gift_product && typeof item.gift_product === "object"
            ? item.gift_product
            : {};

    const candidates = [
        item?.brand_logo,
        product.brand_logo,
        productDetails.brand_logo,
        productData.brand_logo,
        productSnapshot.brand_logo,
        giftProduct.brand_logo
    ];

    for (const value of candidates) {
        if (typeof value === "string" && value.trim()) {
            return value.trim();
        }

        if (value && typeof value === "object") {
            const logo = value.url || value.path || value.src;

            if (typeof logo === "string" && logo.trim()) {
                return logo.trim();
            }
        }
    }

    return "";
};

const resolveImage = (image) => {
    if (!image || typeof image !== "string") return "";

    const value = image.trim();

    if (
        /^https?:\/\//i.test(value) ||
        value.startsWith("data:")
    ) {
        return value;
    }

    if (value.startsWith("//")) {
        return `https:${value}`;
    }

    return `${API_BASE}/${value.replace(/^\/+/, "")}`;
};

const getStatus = (item, order) => {
    return String(
        item?.woohoo_status ||
        item?.fulfillment_status ||
        item?.delivery_status ||
        item?.status ||
        order?.woohoo_status ||
        order?.status ||
        "PENDING"
    ).toUpperCase();
};

const getCardStatus = (status, expiryDate) => {
    if (
        ["FAILED", "CANCELLED", "CANCELED", "REJECTED"].includes(status)
    ) {
        return "failed";
    }

    if (["REDEEMED", "USED", "UTILIZED"].includes(status)) {
        return "redeemed";
    }

    if (expiryDate && new Date(expiryDate) < new Date()) {
        return "expired";
    }

    if (
        [
            "SUCCESS",
            "COMPLETED",
            "COMPLETE",
            "DELIVERED",
            "ACTIVE"
        ].includes(status)
    ) {
        return "active";
    }

    return "pending";
};

const getGiftCards = (orders) => {
    return orders.flatMap((order) => {
        const items = Array.isArray(order?.items) ? order.items : [];

        return items.map((item, index) => {
            const product =
                item?.product && typeof item.product === "object"
                    ? item.product
                    : item?.product_details ||
                      item?.product_data ||
                      item?.product_snapshot ||
                      item?.gift_product ||
                      {};

            const status = getStatus(item, order);

            const expiryDate =
                item?.expiry_date ||
                item?.expiryDate ||
                item?.valid_till ||
                item?.validTill ||
                item?.card?.expiry_date ||
                null;

            const quantity = Math.max(
                1,
                Number(item?.quantity || 1)
            );

            const amount =
                item?.line_total ??
                item?.total ??
                item?.total_amount ??
                Number(
                    item?.amount ??
                    item?.price ??
                    product?.price ??
                    0
                ) * quantity;

            return {
                ...item,
                _id: `${order?._id || order?.order_id}-${item?._id || index}`,
                order_id: order?.order_id || order?._id || "—",
                order_date: order?.createdAt || order?.created_at,
                product_name:
                    item?.product_name ||
                    item?.name ||
                    product?.name ||
                    product?.product_name ||
                    "Gift Card",
                brand_logo: getBrandLogo(item),
                amount,
                currency:
                    item?.currency ||
                    item?.currency_code ||
                    order?.currency ||
                    order?.currency_code ||
                    "INR",
                quantity,
                expiry_date: expiryDate,
                card_number:
                    item?.card_number ||
                    item?.cardNumber ||
                    item?.egv_number ||
                    item?.card?.card_number ||
                    "",
                card_pin:
                    item?.card_pin ||
                    item?.pin ||
                    item?.cardPin ||
                    item?.card?.card_pin ||
                    "",
                card_url:
                    item?.card_url ||
                    item?.voucher_url ||
                    item?.download_url ||
                    item?.card?.card_url ||
                    "",
                category:
                    item?.category_name ||
                    item?.category ||
                    product?.category_name ||
                    "Gift Card",
                card_status: getCardStatus(status, expiryDate)
            };
        });
    });
};

function StatusBadge({ status }) {
    const styles = {
        active: "bg-[#e8f3e9] text-[#34764a]",
        expired: "bg-[#f1eee8] text-[#777064]",
        redeemed: "bg-[#e9edf8] text-[#52689a]",
        failed: "bg-[#faeaea] text-[#bd4a4a]",
        pending: "bg-[#fff3dc] text-[#a87524]"
    };

    const labels = {
        active: "Active",
        expired: "Expired",
        redeemed: "Redeemed",
        failed: "Failed",
        pending: "Processing"
    };

    return (
        <span className={`inline-flex shrink-0 rounded-full px-2 py-1 text-[8px] font-bold ${styles[status] || styles.pending}`}>
            {labels[status] || "Processing"}
        </span>
    );
}

function GiftCardItem({ card }) {
    const [showPin, setShowPin] = useState(false);
    const [copied, setCopied] = useState(false);
    const [imageError, setImageError] = useState(false);

    const delivered = [
        "active",
        "expired",
        "redeemed"
    ].includes(card.card_status);

    const imageUrl = resolveImage(card.brand_logo);

    const copyNumber = async () => {
        if (!card.card_number) return;

        try {
            await navigator.clipboard.writeText(card.card_number);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1600);
        } catch {
            setCopied(false);
        }
    };

    return (
        <article className="min-w-0 overflow-hidden rounded-xl border border-[#eae5d9] bg-white transition hover:border-[#d9c9a8] hover:shadow-[0_8px_25px_rgba(61,43,23,0.05)]">

            <div className="flex min-w-0 flex-row items-start gap-3 p-3 sm:gap-4 sm:p-4">

                <div className="flex h-[78px] w-[78px] shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#f0ede5] bg-[#f8f5ec] sm:h-[105px] sm:w-[110px]">
                    {imageUrl && !imageError ? (
                        <img
                            src={imageUrl}
                            alt={card.product_name}
                            onError={() => setImageError(true)}
                            className="h-full w-full object-contain p-2"
                        />
                    ) : (
                        <div className="flex flex-col items-center gap-1 text-[#b89559]">
                            <Gift size={24} strokeWidth={1.5} />
                            <span className="text-[7px] font-bold tracking-widest">
                                TRANZIFT
                            </span>
                        </div>
                    )}
                </div>

                <div className="min-w-0 flex-1">

                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="max-w-full truncate text-[8px] font-bold uppercase tracking-wide text-[#b89559]">
                            {card.category}
                        </span>
                        <StatusBadge status={card.card_status} />
                    </div>

                    <h3 className="mt-1 break-words text-[11px] font-bold leading-5 text-[#26352a] sm:text-[13px]">
                        {card.product_name}
                    </h3>

                    <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[9px] text-[#85847d]">
                        <span className="flex min-w-0 items-center gap-1">
                            <Hash size={10} className="shrink-0" />
                            <span className="max-w-[110px] truncate">
                                {card.order_id}
                            </span>
                        </span>

                        <span className="flex items-center gap-1">
                            <CalendarDays size={10} />
                            {formatDate(card.order_date)}
                        </span>

                        <span className="flex items-center gap-1">
                            <Package size={10} />
                            Qty: {card.quantity}
                        </span>
                    </div>

                    {delivered && card.card_number && (
                        <div className="mt-2 w-full rounded-lg border border-[#eee9dc] bg-[#fffdf7] p-2">

                            <div className="flex min-w-0 items-center justify-between gap-2">
                                <div className="min-w-0">
                                    <p className="text-[8px] font-semibold uppercase tracking-wider text-[#999184]">
                                        Gift Card Number
                                    </p>

                                    <p className="mt-1 truncate text-[10px] font-bold tracking-wide text-[#51232d]">
                                        {card.card_number}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={copyNumber}
                                    className="shrink-0 rounded-md p-1.5 text-[#98713c] hover:bg-[#f2eddf]"
                                    aria-label="Copy gift card number"
                                >
                                    {copied ? (
                                        <CheckCircle2 size={13} />
                                    ) : (
                                        <Copy size={13} />
                                    )}
                                </button>
                            </div>

                            {card.card_pin && (
                                <div className="mt-2 flex items-center justify-between border-t border-[#eee9dc] pt-2">
                                    <div>
                                        <p className="text-[8px] font-semibold uppercase tracking-wider text-[#999184]">
                                            PIN
                                        </p>

                                        <p className="mt-1 text-[10px] font-bold tracking-widest text-[#51232d]">
                                            {showPin ? card.card_pin : "••••••"}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setShowPin(!showPin)}
                                        className="rounded-md p-1.5 text-[#98713c] hover:bg-[#f2eddf]"
                                        aria-label="Toggle PIN visibility"
                                    >
                                        {showPin ? (
                                            <EyeOff size={13} />
                                        ) : (
                                            <Eye size={13} />
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {card.card_status === "pending" && (
                        <p className="mt-2 flex items-center gap-1 text-[9px] text-[#a87524]">
                            <Clock3 size={11} />
                            Gift card is being processed.
                        </p>
                    )}

                    {card.card_status === "failed" && (
                        <p className="mt-2 flex items-center gap-1 text-[9px] text-[#bd4a4a]">
                            <XCircle size={11} />
                            Delivery failed. Contact support.
                        </p>
                    )}

                    {card.expiry_date && (
                        <p className="mt-2 text-[9px] text-[#8c887d]">
                            Valid until: {formatDate(card.expiry_date)}
                        </p>
                    )}
                </div>

                <div className="hidden shrink-0 text-right sm:block">
                    <p className="text-[9px] text-[#999184]">
                        Card Value
                    </p>

                    <p className="mt-1 text-[15px] font-extrabold text-[#51232d]">
                        {formatPrice(card.amount, card.currency)}
                    </p>

                    {card.card_url && (
                        <a
                            href={card.card_url}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 inline-flex items-center gap-1 rounded-md bg-[#51232d] px-3 py-2 text-[9px] font-semibold text-white hover:bg-[#6b3440]"
                        >
                            View Card
                            <ChevronRight size={11} />
                        </a>
                    )}
                </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#f0ede5] px-3 py-2.5 sm:hidden">
                <div>
                    <p className="text-[8px] text-[#999184]">
                        Card Value
                    </p>

                    <p className="text-[13px] font-extrabold text-[#51232d]">
                        {formatPrice(card.amount, card.currency)}
                    </p>
                </div>

                {card.card_url && (
                    <a
                        href={card.card_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md bg-[#51232d] px-3 py-2 text-[9px] font-semibold text-white"
                    >
                        View Card
                        <ChevronRight size={11} />
                    </a>
                )}
            </div>

        </article>
    );
}

export default function MyGiftCardsPage() {
    const [orders, setOrders] = useState([]);
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState("active");
    const [loading, setLoading] = useState(true);
    const [authChecking, setAuthChecking] = useState(true);
    const [error, setError] = useState("");

    const fetchCards = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const profileResponse = await fetch(
                `${API_URL}/auth/profile`,
                {
                    method: "GET",
                    credentials: "include",
                    headers: {
                        Accept: "application/json"
                    },
                    cache: "no-store"
                }
            );

            if (
                profileResponse.status === 401 ||
                profileResponse.status === 403
            ) {
                setUser(null);
                setOrders([]);
                window.location.replace("/login");
                return;
            }

            const profileResult = await profileResponse
                .json()
                .catch(() => null);

            if (
                !profileResponse.ok ||
                profileResult?.status === false
            ) {
                throw new Error(
                    profileResult?.message ||
                    "Unable to verify your account."
                );
            }

            const customer =
                profileResult?.user ||
                profileResult?.data?.user ||
                profileResult?.profile ||
                profileResult?.data;

            if (!customer || typeof customer !== "object") {
                throw new Error(
                    "Customer profile was not returned by the server."
                );
            }

            const role = String(
                customer.originalRole ||
                customer.role ||
                "user"
            ).toLowerCase();

            if (
                [
                    "admin",
                    "super_admin",
                    "administrator"
                ].includes(role)
            ) {
                setUser(null);
                setOrders([]);
                window.location.replace("/admin/dashboard");
                return;
            }

            if (!["user", "customer"].includes(role)) {
                throw new Error(
                    "This page is only available to customer accounts."
                );
            }

            if (!(customer._id || customer.id)) {
                throw new Error(
                    "Customer profile could not be verified."
                );
            }

            setUser({
                ...customer,
                role: "customer"
            });

            const ordersResponse = await fetch(
                `${API_URL}/orders`,
                {
                    method: "GET",
                    credentials: "include",
                    headers: {
                        Accept: "application/json"
                    },
                    cache: "no-store"
                }
            );

            if (
                ordersResponse.status === 401 ||
                ordersResponse.status === 403
            ) {
                setOrders([]);
                window.location.replace("/login");
                return;
            }

            const ordersResult = await ordersResponse
                .json()
                .catch(() => null);

            if (
                !ordersResponse.ok ||
                ordersResult?.success === false
            ) {
                throw new Error(
                    ordersResult?.message ||
                    "Unable to load your gift cards."
                );
            }

            setOrders(getArray(ordersResult));

        } catch (err) {
            console.error("My Gift Cards error:", err);
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
            setAuthChecking(false);
        }
    }, []);

    useEffect(() => {
        fetchCards();
    }, [fetchCards]);

    const cards = useMemo(
        () => getGiftCards(orders),
        [orders]
    );

    const counts = useMemo(() => ({
        active: cards.filter((card) =>
            ["active", "pending"].includes(card.card_status)
        ).length,

        expired: cards.filter(
            (card) => card.card_status === "expired"
        ).length,

        redeemed: cards.filter(
            (card) => card.card_status === "redeemed"
        ).length,

        failed: cards.filter(
            (card) => card.card_status === "failed"
        ).length
    }), [cards]);

    const filteredCards = useMemo(() => {
        if (activeTab === "all") return cards;

        if (activeTab === "active") {
            return cards.filter((card) =>
                ["active", "pending"].includes(card.card_status)
            );
        }

        return cards.filter(
            (card) => card.card_status === activeTab
        );
    }, [cards, activeTab]);

    const tabs = [
        { id: "active", label: "Active", count: counts.active },
        { id: "expired", label: "Expired", count: counts.expired },
        { id: "redeemed", label: "Redeemed", count: counts.redeemed },
        { id: "failed", label: "Failed", count: counts.failed },
        { id: "all", label: "All Cards", count: cards.length }
    ];

    if (authChecking) {
        return (
            <div className="flex min-h-[65vh] items-center justify-center">
                <div className="text-center">
                    <Loader2
                        size={27}
                        className="mx-auto animate-spin text-[#b89559]"
                    />

                    <p className="mt-3 text-[10px] font-medium text-[#85847d]">
                        Verifying your customer account...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full min-w-0 max-w-full overflow-x-clip">

            <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">

                <div className="min-w-0">
                    <p className="mb-1 text-[8px] font-bold uppercase tracking-[1.8px] text-[#b89559] sm:text-[9px]">
                        Your collection
                    </p>

                    <h1 className="text-[21px] font-extrabold tracking-tight text-[#10291d] sm:text-[25px] lg:text-[29px]">
                        My Gift Cards
                    </h1>

                    <p className="mt-1 text-[10px] text-[#85847d] sm:text-[11px]">
                        Welcome back, {user?.name || user?.full_name || "Customer"}.
                        Manage your gift cards here.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchCards}
                    disabled={loading}
                    className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#e8e1d3] bg-white px-3 py-2 text-[9px] font-semibold text-[#51232d] transition hover:bg-[#f8f4e9] disabled:opacity-50 sm:px-3.5 sm:text-[10px]"
                >
                    <RefreshCw
                        size={12}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:grid-cols-4 sm:gap-3">
                {[
                    {
                        label: "Total Cards",
                        value: cards.length,
                        icon: Gift
                    },
                    {
                        label: "Active Cards",
                        value: counts.active,
                        icon: CheckCircle2
                    },
                    {
                        label: "Redeemed",
                        value: counts.redeemed,
                        icon: Award
                    },
                    {
                        label: "Expired",
                        value: counts.expired,
                        icon: Clock3
                    }
                ].map((item) => (
                    <div
                        key={item.label}
                        className="min-w-0 rounded-xl border border-[#ebe6d9] bg-white p-3 sm:p-3.5"
                    >
                        <div className="flex items-center justify-between gap-1">
                            <span className="truncate text-[9px] font-medium text-[#85847d] sm:text-[10px]">
                                {item.label}
                            </span>

                            <item.icon
                                size={14}
                                className="shrink-0 text-[#b89559]"
                            />
                        </div>

                        <p className="mt-2 text-[19px] font-extrabold text-[#51232d] sm:text-[21px]">
                            {item.value}
                        </p>
                    </div>
                ))}
            </div>

            <div className="mt-6 min-w-0 border-b border-[#e9e5d9] sm:mt-7">
                <div className="flex gap-4 overflow-x-auto whitespace-nowrap sm:gap-7">
                    {tabs.map((tab) => (
                        <button
                            type="button"
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`relative shrink-0 pb-3 text-[10px] font-semibold transition sm:text-[11px] ${
                                activeTab === tab.id
                                    ? "text-[#285c40]"
                                    : "text-[#85847d] hover:text-[#51232d]"
                            }`}
                        >
                            {tab.label}

                            <span className="ml-1 text-[9px] text-[#aaa397]">
                                {tab.count}
                            </span>

                            {activeTab === tab.id && (
                                <span className="absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-[#356b4b]" />
                            )}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mt-4 min-w-0 sm:mt-5">

                {loading ? (
                    <div className="flex min-h-[250px] flex-col items-center justify-center">
                        <Loader2
                            size={25}
                            className="animate-spin text-[#b89559]"
                        />

                        <p className="mt-3 text-[10px] text-[#85847d]">
                            Loading your gift cards...
                        </p>
                    </div>
                ) : error ? (
                    <div className="flex min-h-[250px] flex-col items-center justify-center px-4 text-center">
                        <XCircle
                            size={30}
                            className="text-[#b95c55]"
                        />

                        <h2 className="mt-3 text-[14px] font-bold text-[#192b20]">
                            Unable to load cards
                        </h2>

                        <p className="mt-2 max-w-sm break-words text-[10px] text-[#85847d]">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={fetchCards}
                            className="mt-4 rounded-lg bg-[#51232d] px-4 py-2 text-[10px] font-semibold text-white"
                        >
                            Try Again
                        </button>
                    </div>
                ) : filteredCards.length > 0 ? (
                    <div className="grid w-full min-w-0 grid-cols-1 gap-3 2xl:grid-cols-2">
                        {filteredCards.map((card) => (
                            <GiftCardItem
                                key={card._id}
                                card={card}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex min-h-[280px] flex-col items-center justify-center px-5 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#10291d] text-[#10291d]">
                            {activeTab === "expired" ? (
                                <Clock3 size={25} />
                            ) : activeTab === "redeemed" ? (
                                <CheckCircle2 size={25} />
                            ) : activeTab === "failed" ? (
                                <XCircle size={25} />
                            ) : (
                                <Gift size={25} />
                            )}
                        </div>

                        <h2 className="mt-5 text-[17px] font-bold tracking-tight text-[#10291d] sm:text-[20px]">
                            {activeTab === "active"
                                ? "No Cards Yet"
                                : activeTab === "expired"
                                ? "No Expired Cards"
                                : activeTab === "redeemed"
                                ? "No Redeemed Cards"
                                : activeTab === "failed"
                                ? "No Failed Cards"
                                : "No Gift Cards"}
                        </h2>

                        <p className="mt-2 max-w-sm text-[10px] text-[#85847d]">
                            {activeTab === "active"
                                ? "Your purchased gift cards will appear here once your order is processed."
                                : "There are no gift cards in this section."}
                        </p>

                        {activeTab === "active" && (
                            <Link
                                href="/"
                                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#51232d] px-5 py-2.5 text-[10px] font-semibold text-white hover:bg-[#6b3440]"
                            >
                                <ShoppingBag size={13} />
                                Explore Gift Cards
                            </Link>
                        )}
                    </div>
                )}
            </div>

            <div className="mt-8 border-t border-[#e9e5d9] pt-4 text-center text-[9px] text-[#aaa397] sm:mt-9 sm:text-[10px]">
                © 2026 Tranzift. All rights reserved.
            </div>
        </div>
    );
}
