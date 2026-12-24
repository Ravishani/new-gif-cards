
"use client";

import React, {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import Link from "next/link";

import {
    Gift,
    Tag,
    Copy,
    Check,
    ArrowRight,
    Sparkles,
    TicketPercent,
    RefreshCw,
} from "lucide-react";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = API_BASE.endsWith("/api")
    ? API_BASE
    : `${API_BASE}/api`;

const API_ORIGIN = (() => {
    try {
        return new URL(API_BASE).origin;
    } catch {
        return API_BASE;
    }
})();

const DEFAULT_COLORS = {
    primaryColor: "#5A2020",
    secondaryColor: "#FF9500",
    accentColor: "#CEB282",
    backgroundColor: "#FFFFFF",
    surfaceColor: "#FFFFFF",
    textColor: "#35151D",
};

const resolveImage = (image) => {
    if (!image || typeof image !== "string") return "";

    const path = image.trim();

    if (/^(https?:\/\/|data:image\/)/i.test(path)) {
        return path;
    }

    return `${API_ORIGIN}/${path.replace(/^\/+/, "")}`;
};

const getProductImage = (product) => {
    if (!product || typeof product !== "object") return "";

    return resolveImage(
        product.brand_logo ||
        product.image ||
        product.product_image ||
        product.thumbnail ||
        ""
    );
};

const getProductName = (product) => {
    if (!product || typeof product !== "object") {
        return "Gift Card";
    }

    return (
        product.name ||
        product.title ||
        product.product_name ||
        "Gift Card"
    );
};

const getProductUrl = (product) => {
    if (!product || typeof product !== "object") {
        return "/gift-cards";
    }

    const identifier =
        product.url ||
        product.slug ||
        product.sku ||
        product._id;

    return identifier
        ? `/gift-cards/${encodeURIComponent(identifier)}`
        : "/gift-cards";
};

const formatPrice = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(Number(amount) || 0);
};

const formatDate = (date) => {
    if (!date) return "";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "";

    return parsed.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const getCouponStatus = (coupon) => {
    const now = new Date();

    const startDate = coupon.start_date
        ? new Date(coupon.start_date)
        : null;

    const expiryDate = coupon.expiry_date
        ? new Date(coupon.expiry_date)
        : null;

    if (coupon.status !== "active") return "inactive";

    if (startDate && startDate > now) return "upcoming";

    if (expiryDate) {
        expiryDate.setHours(23, 59, 59, 999);

        if (expiryDate < now) return "expired";
    }

    if (
        coupon.usage_limit &&
        Number(coupon.used_count || 0) >= Number(coupon.usage_limit)
    ) {
        return "used";
    }

    return "active";
};

const getDiscountText = (coupon) => {
    if (coupon.discount_type === "percentage") {
        return `${Number(coupon.discount_value)}%`;
    }

    return formatPrice(coupon.discount_value);
};

const extractData = (result) => {
    if (Array.isArray(result)) return result;

    if (Array.isArray(result?.data)) return result.data;

    if (Array.isArray(result?.data?.coupons)) {
        return result.data.coupons;
    }

    if (Array.isArray(result?.data?.items)) {
        return result.data.items;
    }

    return [];
};

function ProductImage({ product, name }) {
    const [imageError, setImageError] = useState(false);

    const image = getProductImage(product);

    useEffect(() => {
        setImageError(false);
    }, [product?._id, product?.sku, image]);

    return (
        <div className="relative flex h-[105px] w-full items-center justify-center overflow-hidden rounded-lg bg-[var(--website-background)] p-2 sm:h-[125px] lg:h-[140px]">
            {image && !imageError ? (
                <img
                    src={image}
                    alt={name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    onError={() => setImageError(true)}
                />
            ) : (
                <div className="flex h-full w-full flex-col items-center justify-center text-[var(--website-primary)]">
                    <Gift size={25} strokeWidth={1.3} />

                    <span className="mt-1 text-[7px] font-bold tracking-[2px]">
                        TRANZIFT
                    </span>
                </div>
            )}

            <span className="absolute left-1.5 top-1.5 flex items-center gap-1 rounded-full border border-white/70 bg-white/90 px-2 py-1 text-[7px] font-bold uppercase tracking-wider text-[var(--website-primary)] shadow-sm">
                <Gift size={9} className="text-[var(--website-secondary)]" />
                Gift Pick
            </span>
        </div>
    );
}

export default function OffersPage() {
    const [coupons, setCoupons] = useState([]);
    const [colors, setColors] = useState(DEFAULT_COLORS);

    const [loading, setLoading] = useState(true);
    const [copiedCode, setCopiedCode] = useState("");
    const [activeFilter, setActiveFilter] = useState("all");
    const [error, setError] = useState("");

    const fetchCoupons = useCallback(async (signal) => {
        try {
            setError("");

            const response = await fetch(
                `${API_URL}/coupons/all-public`,
                {
                    method: "GET",
                    headers: {
                        Accept: "application/json",
                    },
                    cache: "no-store",
                    signal,
                }
            );

            const result = await response.json();

            if (!response.ok || result?.success === false) {
                throw new Error(
                    result?.message || "Unable to load offers."
                );
            }

            setCoupons(extractData(result));
        } catch (err) {
            if (err.name === "AbortError") return;

            console.error("Offers API Error:", err);

            setError(
                err.message || "Unable to load offers right now."
            );
        }
    }, []);

    const fetchColors = useCallback(async (signal) => {
        try {
            const response = await fetch(
                `${API_URL}/website-colors`,
                {
                    method: "GET",
                    headers: {
                        Accept: "application/json",
                    },
                    cache: "no-store",
                    signal,
                }
            );

            if (!response.ok) return;

            const result = await response.json();

            if (result?.success && result?.data) {
                setColors({
                    ...DEFAULT_COLORS,
                    ...Object.fromEntries(
                        Object.entries(DEFAULT_COLORS).map(
                            ([key, fallback]) => [
                                key,
                                result.data[key] || fallback,
                            ]
                        )
                    ),
                });
            }
        } catch (err) {
            if (err.name !== "AbortError") {
                console.error("Website Colors Error:", err);
            }
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        const loadData = async () => {
            setLoading(true);

            await Promise.all([
                fetchCoupons(controller.signal),
                fetchColors(controller.signal),
            ]);

            if (!controller.signal.aborted) {
                setLoading(false);
            }
        };

        loadData();

        const handleColorsUpdate = () => {
            fetchColors();
        };

        window.addEventListener(
            "websiteColorsUpdated",
            handleColorsUpdate
        );

        return () => {
            controller.abort();

            window.removeEventListener(
                "websiteColorsUpdated",
                handleColorsUpdate
            );
        };
    }, [fetchCoupons, fetchColors]);

    const themeStyle = {
        "--website-primary": colors.primaryColor,
        "--website-secondary": colors.secondaryColor,
        "--website-accent": colors.accentColor,
        "--website-background": colors.backgroundColor,
        "--website-surface": colors.surfaceColor,
        "--website-text": colors.textColor,
        "--website-border": `color-mix(in srgb, ${colors.secondaryColor} 24%, ${colors.backgroundColor})`,
        "--website-muted": `color-mix(in srgb, ${colors.textColor} 65%, ${colors.backgroundColor})`,
    };

    const activeCoupons = useMemo(() => {
        return coupons.filter(
            (coupon) => getCouponStatus(coupon) === "active"
        );
    }, [coupons]);

    const upcomingCoupons = useMemo(() => {
        return coupons.filter(
            (coupon) => getCouponStatus(coupon) === "upcoming"
        );
    }, [coupons]);

    const filteredCoupons = useMemo(() => {
        if (activeFilter === "all") return activeCoupons;

        return activeCoupons.filter(
            (coupon) => coupon.discount_type === activeFilter
        );
    }, [activeCoupons, activeFilter]);

    const productOfferCards = useMemo(() => {
        return filteredCoupons.flatMap((coupon) => {
            const products = Array.isArray(coupon.product_ids)
                ? coupon.product_ids
                : [];

            return products
                .filter(
                    (product) =>
                        product &&
                        typeof product === "object" &&
                        !Array.isArray(product)
                )
                .map((product, index) => ({
                    ...coupon,
                    product,
                    cardKey: `${coupon._id || coupon.coupon_code}-${product._id || index}`,
                }));
        });
    }, [filteredCoupons]);

    const copyCoupon = async (code) => {
        if (!code) return;

        try {
            await navigator.clipboard.writeText(code);

            setCopiedCode(code);

            setTimeout(() => {
                setCopiedCode((current) =>
                    current === code ? "" : current
                );
            }, 2000);
        } catch (err) {
            console.error("Unable to copy coupon:", err);
        }
    };

    const retryFetch = async () => {
        setLoading(true);
        setError("");

        try {
            await fetchCoupons();
        } finally {
            setLoading(false);
        }
    };

    return (
        <main
            style={themeStyle}
            className="min-h-screen overflow-hidden bg-[var(--website-background)] text-[var(--website-text)]"
        >
            {/* Hero Section */}
            <section className="relative overflow-hidden bg-[var(--website-primary)] px-4 py-10 text-white sm:py-14 lg:py-16">
                <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-white/10" />

                <div className="pointer-events-none absolute -right-10 -top-14 h-52 w-52 rounded-full border border-white/10" />

                <div className="pointer-events-none absolute -bottom-32 -left-20 h-64 w-64 rounded-full border border-white/10" />

                <div className="relative mx-auto max-w-7xl text-center">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.22em] text-[var(--website-accent)]">
                        <Sparkles size={13} />
                        Special Deals For You
                    </div>

                    <h1 className="mt-4 font-serif text-3xl font-medium leading-tight sm:text-5xl lg:text-6xl">
                        A Little More
                        <br />
                        <span className="italic text-[var(--website-accent)]">
                            Joy, A Lot More Savings.
                        </span>
                    </h1>

                    <p className="mx-auto mt-4 max-w-lg text-[11px] leading-6 text-white/70 sm:text-sm">
                        Discover exclusive offers on your favourite
                        gift cards and make every purchase more rewarding.
                    </p>

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                        <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-[10px] text-white/85">
                            <Tag
                                size={13}
                                className="text-[var(--website-accent)]"
                            />
                            {productOfferCards.length} Gift Card Offers
                        </div>

                        <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-[10px] text-white/85">
                            <Gift
                                size={13}
                                className="text-[var(--website-accent)]"
                            />
                            Exclusive Savings
                        </div>
                    </div>
                </div>
            </section>

            {/* Offers Section */}
            <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
                <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <span className="mb-1.5 inline-block text-[9px] font-bold uppercase tracking-[2px] text-[var(--website-secondary)]">
                            Made For Every Purchase
                        </span>

                        <h2 className="font-serif text-xl font-semibold tracking-tight text-[var(--website-primary)] sm:text-2xl">
                            Explore Exclusive Offers
                        </h2>

                        <p className="mt-1.5 max-w-md text-[10px] leading-5 text-[var(--website-muted)] sm:text-xs">
                            Choose your favourite offer and save more
                            on selected gift cards.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {[
                            { label: "All Offers", value: "all" },
                            { label: "Percentage Off", value: "percentage" },
                            { label: "Flat Discount", value: "fixed" },
                        ].map((filter) => (
                            <button
                                key={filter.value}
                                type="button"
                                onClick={() => setActiveFilter(filter.value)}
                                className={`shrink-0 rounded-full px-3.5 py-2 text-[10px] font-semibold transition-all duration-300 ${
                                    activeFilter === filter.value
                                        ? "bg-[var(--website-primary)] text-white shadow-sm"
                                        : "border border-[var(--website-border)] bg-[var(--website-surface)] text-[var(--website-text)] hover:border-[var(--website-secondary)] hover:text-[var(--website-primary)]"
                                }`}
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Loading Skeleton */}
                {loading && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
                            <div
                                key={item}
                                className="animate-pulse rounded-xl border border-[var(--website-border)] bg-[var(--website-surface)] p-2"
                            >
                                <div className="h-[105px] rounded-lg bg-[var(--website-primary)]/10 sm:h-[125px] lg:h-[140px]" />

                                <div className="mx-auto mt-3 h-3 w-3/4 rounded bg-[var(--website-primary)]/10" />

                                <div className="mt-3 h-9 rounded-md bg-[var(--website-primary)]/10" />

                                <div className="mt-2 h-7 rounded-md bg-[var(--website-primary)]/10" />
                            </div>
                        ))}
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="rounded-xl border border-red-100 bg-[var(--website-surface)] px-5 py-10 text-center">
                        <Gift
                            size={32}
                            className="mx-auto text-red-400"
                        />

                        <h3 className="mt-3 text-sm font-semibold text-[var(--website-primary)]">
                            Unable to load offers
                        </h3>

                        <p className="mt-2 text-xs text-[var(--website-muted)]">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={retryFetch}
                            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--website-primary)] px-5 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
                        >
                            <RefreshCw size={13} />
                            Try Again
                        </button>
                    </div>
                )}

                {/* Compact Product Offer Cards */}
                {!loading && !error && productOfferCards.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                        {productOfferCards.map((item) => {
                            const coupon = item;
                            const product = item.product;
                            const name = getProductName(product);
                            const productUrl = getProductUrl(product);
                            const isCopied =
                                copiedCode === coupon.coupon_code;

                            return (
                                <article
                                    key={item.cardKey}
                                    className="group min-w-0 overflow-hidden rounded-xl border border-[var(--website-border)] bg-[var(--website-surface)] p-2 shadow-[0_2px_10px_rgba(81,35,45,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--website-accent)] hover:shadow-[0_8px_20px_rgba(81,35,45,0.09)] sm:p-2.5"
                                >
                                    <Link
                                        href={productUrl}
                                        title={name}
                                        className="block"
                                    >
                                        <div className="relative">
                                            <ProductImage
                                                product={product}
                                                name={name}
                                            />

                                            <span className="absolute right-1.5 top-1.5 rounded-md bg-[var(--website-primary)] px-2 py-1 text-[8px] font-bold text-white shadow-sm">
                                                {getDiscountText(coupon)} OFF
                                            </span>
                                        </div>

                                        <h3
                                            title={name}
                                            className="mt-2 truncate text-center text-[10px] font-bold text-[var(--website-primary)] transition-colors group-hover:text-[var(--website-secondary)] sm:text-xs"
                                        >
                                            {name}
                                        </h3>
                                    </Link>

                                    <div className="mt-2 flex items-center justify-between gap-1 border-y border-[var(--website-border)] py-1.5">
                                        <div className="min-w-0">
                                            <p className="text-[7px] uppercase tracking-wider text-[var(--website-muted)]">
                                                Special Offer
                                            </p>

                                            <p className="truncate text-[9px] font-semibold text-[var(--website-text)]">
                                                {coupon.title}
                                            </p>
                                        </div>

                                        <span className="shrink-0 rounded-full bg-green-50 px-2 py-1 text-[7px] font-bold text-green-700">
                                            LIVE
                                        </span>
                                    </div>

                                    {/* Coupon Code */}
                                    <div className="mt-2 flex items-center justify-between gap-1 rounded-md border border-dashed border-[var(--website-accent)] bg-[var(--website-background)] px-2 py-1.5">
                                        <div className="min-w-0">
                                            <p className="text-[7px] text-[var(--website-muted)]">
                                                USE CODE
                                            </p>

                                            <p className="truncate text-[9px] font-extrabold tracking-wider text-[var(--website-primary)]">
                                                {coupon.coupon_code}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                copyCoupon(coupon.coupon_code)
                                            }
                                            className="flex shrink-0 items-center gap-1 rounded-md bg-[var(--website-primary)] px-2 py-2 text-[8px] font-semibold text-white transition hover:opacity-80"
                                        >
                                            {isCopied ? (
                                                <>
                                                    <Check size={10} />
                                                    Copied
                                                </>
                                            ) : (
                                                <>
                                                    <Copy size={10} />
                                                    Copy
                                                </>
                                            )}
                                        </button>
                                    </div>

                                    {/* Minimum Order */}
                                    <div className="mt-2 flex items-center justify-between gap-1">
                                        <span className="text-[7px] text-[var(--website-muted)]">
                                            Min. Order
                                        </span>

                                        <span className="text-[8px] font-semibold text-[var(--website-text)]">
                                            {Number(coupon.min_order_amount) > 0
                                                ? formatPrice(coupon.min_order_amount)
                                                : "No Minimum"}
                                        </span>
                                    </div>

                                    {/* Shop Button */}
                                    <Link
                                        href={productUrl}
                                        className="mt-2 flex items-center justify-center gap-1 rounded-md bg-[var(--website-primary)] px-2 py-2 text-[8px] font-bold text-white transition hover:bg-[var(--website-secondary)]"
                                    >
                                        Shop Now
                                        <ArrowRight size={10} />
                                    </Link>
                                </article>
                            );
                        })}
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && productOfferCards.length === 0 && (
                    <div className="rounded-xl border border-dashed border-[var(--website-border)] bg-[var(--website-surface)] px-5 py-12 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--website-background)] text-[var(--website-secondary)]">
                            <TicketPercent size={24} />
                        </div>

                        <h3 className="mt-3 font-serif text-lg font-medium text-[var(--website-primary)]">
                            No Offers Available
                        </h3>

                        <p className="mx-auto mt-2 max-w-sm text-[10px] leading-5 text-[var(--website-muted)]">
                            There are no active offers at the moment.
                            Please check back soon for exciting deals.
                        </p>

                        {activeFilter !== "all" && (
                            <button
                                type="button"
                                onClick={() => setActiveFilter("all")}
                                className="mt-4 rounded-full bg-[var(--website-primary)] px-5 py-2.5 text-[10px] font-semibold text-white"
                            >
                                View All Offers
                            </button>
                        )}
                    </div>
                )}
            </section>

            {/* Upcoming Offers */}
            {!loading && upcomingCoupons.length > 0 && (
                <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
                    <div className="mb-5">
                        <span className="text-[9px] font-bold uppercase tracking-[2px] text-[var(--website-secondary)]">
                            Coming Soon
                        </span>

                        <h2 className="mt-1.5 font-serif text-xl font-semibold text-[var(--website-primary)]">
                            Upcoming Offers
                        </h2>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                        {upcomingCoupons.map((coupon) => (
                            <div
                                key={coupon._id || coupon.coupon_code}
                                className="rounded-xl border border-[var(--website-border)] bg-[var(--website-surface)] p-3"
                            >
                                <div className="flex items-center gap-2.5">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--website-background)] text-[var(--website-primary)]">
                                        <Gift size={19} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <h3 className="truncate text-[10px] font-semibold text-[var(--website-primary)]">
                                            {coupon.title}
                                        </h3>

                                        <p className="mt-1 text-[8px] text-[var(--website-muted)]">
                                            Starts {formatDate(coupon.start_date)}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-3 flex items-center justify-between gap-1">
                                    <span className="text-xs font-bold text-[var(--website-primary)]">
                                        {getDiscountText(coupon)} OFF
                                    </span>

                                    <span className="rounded-full bg-[var(--website-background)] px-2 py-1 text-[7px] font-bold text-[var(--website-secondary)]">
                                        COMING SOON
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Bottom CTA */}
            <section className="mx-4 mb-10 overflow-hidden rounded-xl bg-[var(--website-primary)] px-5 py-8 text-center text-white sm:mx-auto sm:max-w-7xl sm:px-10">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[var(--website-accent)]">
                    <Gift size={19} />
                </div>

                <h2 className="mt-3 font-serif text-xl font-medium sm:text-2xl">
                    Make Every Purchase Special
                </h2>

                <p className="mx-auto mt-2 max-w-md text-[10px] leading-5 text-white/65 sm:text-xs">
                    Discover beautiful gifts, enjoy exclusive deals
                    and make every occasion a little more memorable.
                </p>

                <Link
                    href="/gift-cards"
                    className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--website-accent)] px-5 py-2.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-[var(--website-primary)] transition hover:brightness-110"
                >
                    Explore Collection
                    <ArrowRight size={12} />
                </Link>
            </section>
        </main>
    );
}
