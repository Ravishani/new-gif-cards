
"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
    Gift,
    RefreshCw,
    ArrowRight,
    Sparkles,
    Heart,
    ShieldCheck,
} from "lucide-react";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const PRODUCTS_ENDPOINT = `${API_URL}/api/products`;

const API_ORIGIN = (() => {
    try {
        return new URL(API_URL).origin;
    } catch {
        return API_URL;
    }
})();

const resolveImage = (image) => {
    if (!image || typeof image !== "string") return "";

    const imagePath = image.trim();

    if (/^(https?:\/\/|data:image\/)/i.test(imagePath)) {
        return imagePath;
    }

    return `${API_ORIGIN}/${imagePath.replace(/^\/+/, "")}`;
};

const getProductImage = (product) => {
    return resolveImage(product?.brand_logo || "");
};

function ProductImage({ product, name }) {
    const [imageError, setImageError] = useState(false);

    const image = getProductImage(product);

    useEffect(() => {
        setImageError(false);
    }, [product?._id, product?.sku, image]);

    return (
        <div className="relative h-[125px] w-full overflow-hidden rounded-lg bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_12%,var(--website-background,#F8F5EF))] sm:h-[155px] sm:rounded-xl lg:h-[175px]">
            {image && !imageError ? (
                <img
                    src={image}
                    alt={product?.images?.altText || name}
                    loading="lazy"
                    decoding="async"
                    className="block h-full w-full rounded-lg object-contain p-1.5 sm:rounded-xl sm:p-2"
                    onError={() => setImageError(true)}
                />
            ) : (
                <div className="flex h-full w-full flex-col items-center justify-center rounded-lg bg-[linear-gradient(135deg,var(--website-background,#F8F5EF),color-mix(in_srgb,var(--website-secondary,#B89559)_35%,white))] text-[var(--website-primary,#51232D)]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_45%,transparent)] bg-white/40 sm:h-12 sm:w-12">
                        <Gift size={23} strokeWidth={1.3} />
                    </div>

                    <span className="mt-2 text-[8px] font-bold tracking-[2px]">
                        TRANZIFT
                    </span>
                </div>
            )}

            <div className="absolute left-2 top-2 z-10 flex items-center gap-1 rounded-full border border-white/70 bg-white/90 px-2 py-1 shadow-sm backdrop-blur-sm">
                <Sparkles
                    size={9}
                    className="text-[var(--website-secondary,#B89559)]"
                />

                <span className="text-[7px] font-bold uppercase tracking-wider text-[var(--website-primary,#51232D)]">
                    Gift Pick
                </span>
            </div>
        </div>
    );
}

export default function GiftCardProducts() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchProducts = useCallback(async (signal) => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(PRODUCTS_ENDPOINT, {
                method: "GET",
                headers: {
                    Accept: "application/json",
                },
                cache: "no-store",
                signal,
            });

            const result = await response.json();

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.message || "Unable to fetch products"
                );
            }

            const productList = Array.isArray(result.data)
                ? result.data
                : [];

            setProducts(
                productList.filter(
                    (product) =>
                        !product.status ||
                        String(product.status).toLowerCase() === "active"
                )
            );
        } catch (err) {
            if (err.name === "AbortError") return;

            console.error("Products API Error:", err);
            setError(err.message || "Something went wrong.");
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        fetchProducts(controller.signal);

        return () => controller.abort();
    }, [fetchProducts]);

    const handleRetry = () => {
        fetchProducts();
    };

    return (
        <section className="relative overflow-hidden bg-[var(--website-background,#F8F5EF)] px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
            <div className="pointer-events-none absolute -left-28 top-10 h-64 w-64 rounded-full bg-[color-mix(in_srgb,var(--website-accent,#DCC18F)_15%,transparent)] blur-3xl" />

            <div className="pointer-events-none absolute -right-28 bottom-0 h-72 w-72 rounded-full bg-[color-mix(in_srgb,var(--website-primary,#51232D)_6%,transparent)] blur-3xl" />

            <div className="relative mx-auto max-w-7xl">
                <div className="mb-8 flex flex-col gap-5 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
                    <div className="max-w-2xl">
                        <div className="mb-3 flex items-center gap-3">
                            <span className="h-px w-8 bg-[var(--website-secondary,#B89559)]" />

                            <span className="text-[10px] font-bold uppercase tracking-[3px] text-[var(--website-secondary,#B89559)]">
                                A Little Something Special
                            </span>

                            <Sparkles
                                size={13}
                                className="text-[var(--website-secondary,#B89559)]"
                            />
                        </div>

                        <h2 className="font-serif text-[29px] font-medium leading-[1.15] tracking-tight text-[var(--website-primary,#51232D)] sm:text-[37px] lg:text-[43px]">
                            Make Every Occasion

                            <span className="mt-1 block font-normal italic text-[var(--website-secondary,#B89559)]">
                                Worth Remembering.
                            </span>
                        </h2>

                        <p className="mt-3 max-w-lg text-[12px] leading-6 text-[color-mix(in_srgb,var(--website-text,#35151D)_65%,white)] sm:text-[13px] sm:leading-6">
                            Discover thoughtful gift cards from your favourite
                            brands and make every special moment unforgettable.
                        </p>
                    </div>

                    <Link
                        href="/gift-cards"
                        className="group inline-flex w-fit shrink-0 items-center gap-2.5 rounded-full bg-[var(--website-primary,#51232D)] px-5 py-3 text-[10px] font-bold uppercase tracking-[1.3px] text-white shadow-[0_6px_18px_rgba(81,35,45,0.13)] transition-all duration-300 hover:-translate-y-1 hover:bg-[var(--website-secondary,#B89559)] hover:shadow-lg"
                    >
                        Discover Gift Cards

                        <ArrowRight
                            size={14}
                            className="transition-transform duration-300 group-hover:translate-x-1"
                        />
                    </Link>
                </div>

                <div className="mb-5 flex items-center justify-between border-b border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,white)] pb-3">
                    <div className="flex items-center gap-2.5">
                        <span className="h-5 w-[3px] rounded-full bg-[var(--website-secondary,#B89559)]" />

                        <h3 className="font-serif text-base font-semibold text-[var(--website-primary,#51232D)] sm:text-lg">
                            Find the Perfect Gift
                        </h3>
                    </div>

                    {!loading && !error && products.length > 0 && (
                        <span className="text-[9px] font-semibold uppercase tracking-[1px] text-[color-mix(in_srgb,var(--website-text,#35151D)_55%,white)] sm:text-[10px]">
                            {products.length} Collections
                        </span>
                    )}
                </div>

                {loading && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-6">
                        {Array.from({ length: 8 }).map((_, index) => (
                            <div
                                key={index}
                                className="animate-pulse overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_20%,white)] bg-[var(--website-surface,#FFFFFF)] p-2 sm:rounded-2xl sm:p-3"
                            >
                                <div className="h-[125px] rounded-lg bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_12%,white)] sm:h-[155px] lg:h-[175px]" />

                                <div className="mx-auto mt-3 h-3 w-3/4 rounded-full bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_15%,white)]" />

                                <div className="mx-auto mt-2 h-2 w-1/2 rounded-full bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_10%,white)]" />
                            </div>
                        ))}
                    </div>
                )}

                {!loading && error && (
                    <div className="rounded-2xl border border-red-100 bg-[var(--website-surface,#FFFFFF)] px-5 py-12 text-center shadow-sm">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--website-background,#F8F5EF)] text-[var(--website-secondary,#B89559)]">
                            <Gift size={24} strokeWidth={1.5} />
                        </div>

                        <h3 className="mt-4 font-serif text-lg font-semibold text-[var(--website-primary,#51232D)]">
                            Unable to Load Gift Cards
                        </h3>

                        <p className="mt-2 text-xs text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,white)]">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={handleRetry}
                            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--website-primary,#51232D)] px-5 py-2.5 text-[10px] font-bold uppercase tracking-wider text-white transition hover:bg-[var(--website-secondary,#B89559)]"
                        >
                            <RefreshCw size={13} />
                            Try Again
                        </button>
                    </div>
                )}

                {!loading && !error && products.length > 0 && (
                    <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-6">
                        {products.map((product, index) => {
                            const id =
                                product._id ||
                                product.sku ||
                                index;

                            const name =
                                product.name ||
                                product.product_name ||
                                "Gift Card";

                            const productUrl =
                                product.url ||
                                product.sku ||
                                product._id;

                            const href = productUrl
                                ? `/gift-cards/${encodeURIComponent(productUrl)}`
                                : "/gift-cards";

                            return (
                                <Link
                                    href={href}
                                    key={id}
                                    title={name}
                                    className="group block min-w-0"
                                >
                                    <div className="h-full overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_22%,white)] bg-[var(--website-surface,#FFFFFF)] p-2 shadow-[0_3px_12px_rgba(81,35,45,0.04)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[var(--website-accent,#DCC18F)] group-hover:shadow-[0_10px_24px_rgba(81,35,45,0.10)] sm:rounded-2xl sm:p-3">
                                        <ProductImage
                                            product={product}
                                            name={name}
                                        />

                                        <div className="px-1 pb-1 pt-2.5 text-center sm:pt-3">
                                            <h3
                                                title={name}
                                                className="h-5 truncate whitespace-nowrap text-[10px] font-semibold leading-5 text-[var(--website-text,#35151D)] transition-colors duration-300 group-hover:text-[var(--website-primary,#51232D)] sm:h-6 sm:text-xs sm:leading-6 lg:text-sm"
                                            >
                                                {name}
                                            </h3>

                                            <div className="mt-1.5 flex items-center justify-center gap-1.5">
                                                <span className="h-px w-3 bg-[var(--website-accent,#DCC18F)]" />

                                                <span className="text-[7px] font-semibold uppercase tracking-[1px] text-[var(--website-secondary,#B89559)] sm:text-[8px]">
                                                    Thoughtfully Chosen
                                                </span>

                                                <span className="h-px w-3 bg-[var(--website-accent,#DCC18F)]" />
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}

                {!loading && !error && products.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[color-mix(in_srgb,var(--website-secondary,#B89559)_35%,white)] bg-[var(--website-surface,#FFFFFF)] px-5 py-12 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--website-background,#F8F5EF)] text-[var(--website-secondary,#B89559)]">
                            <Gift size={27} strokeWidth={1.4} />
                        </div>

                        <h3 className="mt-4 font-serif text-lg font-semibold text-[var(--website-primary,#51232D)]">
                            Something Special Is Coming
                        </h3>

                        <p className="mt-2 text-xs text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,white)]">
                            Our gift card collection will be available soon.
                        </p>
                    </div>
                )}

                <div className="mt-6 grid grid-cols-3 gap-2 border-t border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,white)] pt-4 sm:mt-8 sm:gap-5 sm:pt-5">
                    <div className="flex flex-col items-center justify-center gap-1.5 text-center sm:flex-row sm:gap-2.5">
                        <Gift
                            size={15}
                            className="text-[var(--website-secondary,#B89559)]"
                            strokeWidth={1.5}
                        />

                        <span className="text-[8px] font-semibold text-[var(--website-text,#35151D)] sm:text-[11px]">
                            Thoughtful Gifting
                        </span>
                    </div>

                    <div className="flex flex-col items-center justify-center gap-1.5 text-center sm:flex-row sm:gap-2.5">
                        <ShieldCheck
                            size={15}
                            className="text-[var(--website-secondary,#B89559)]"
                            strokeWidth={1.5}
                        />

                        <span className="text-[8px] font-semibold text-[var(--website-text,#35151D)] sm:text-[11px]">
                            Secure Shopping
                        </span>
                    </div>

                    <div className="flex flex-col items-center justify-center gap-1.5 text-center sm:flex-row sm:gap-2.5">
                        <Heart
                            size={15}
                            className="text-[var(--website-secondary,#B89559)]"
                            strokeWidth={1.5}
                        />

                        <span className="text-[8px] font-semibold text-[var(--website-text,#35151D)] sm:text-[11px]">
                            Made With Care
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
}
