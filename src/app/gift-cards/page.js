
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
        <div className="relative w-full overflow-hidden rounded-lg bg-[#F7F1E8] sm:rounded-xl">
            {image && !imageError ? (
                <img
                    src={image}
                    alt={product?.images?.altText || name}
                    loading="lazy"
                    decoding="async"
                    className="block h-auto w-full rounded-[5px]"
                    onError={() => setImageError(true)}
                />
            ) : (
                <div className="flex min-h-[180px] w-full flex-col items-center justify-center rounded-lg bg-gradient-to-br from-[#F8EEDC] via-[#F1DFC3] to-[#E6C99E] text-[#51232D]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#B89559]/40 bg-white/40 sm:h-12 sm:w-12">
                        <Gift size={23} strokeWidth={1.3} />
                    </div>

                    <span className="mt-2 text-[8px] font-bold tracking-[2px]">
                        TRANZIFT
                    </span>
                </div>
            )}

            <div className="absolute left-2 top-2 z-10 flex items-center gap-1 rounded-full border border-white/70 bg-white/90 px-2 py-1 shadow-sm backdrop-blur-sm">
                <Sparkles size={9} className="text-[#B89559]" />

                <span className="text-[7px] font-bold uppercase tracking-wider text-[#51232D]">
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
        <section className="relative overflow-hidden bg-[#FBF9F5] px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
            <div className="pointer-events-none absolute -left-28 top-10 h-64 w-64 rounded-full bg-[#DCC18F]/10 blur-3xl" />

            <div className="pointer-events-none absolute -right-28 bottom-0 h-72 w-72 rounded-full bg-[#51232D]/5 blur-3xl" />

            <div className="relative mx-auto max-w-7xl">
                <div className="mb-8 flex flex-col gap-5 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
                    <div className="max-w-2xl">
                        <div className="mb-3 flex items-center gap-3">
                            <span className="h-px w-8 bg-[#B89559]" />

                            <span className="text-[10px] font-bold uppercase tracking-[3px] text-[#9A7545]">
                                A Little Something Special
                            </span>

                            <Sparkles
                                size={13}
                                className="text-[#B89559]"
                            />
                        </div>

                        <h2 className="font-serif text-[29px] font-medium leading-[1.15] tracking-tight text-[#51232D] sm:text-[37px] lg:text-[43px]">
                            Make Every Occasion

                            <span className="mt-1 block font-normal italic text-[#B89559]">
                                Worth Remembering.
                            </span>
                        </h2>

                        <p className="mt-3 max-w-lg text-[12px] leading-6 text-[#77716A] sm:text-[13px] sm:leading-6">
                            Discover thoughtful gift cards from your favourite
                            brands and make every special moment unforgettable.
                        </p>
                    </div>

                    <Link
                        href="/gift-cards"
                        className="group inline-flex w-fit shrink-0 items-center gap-2.5 rounded-full bg-[#51232D] px-5 py-3 text-[10px] font-bold uppercase tracking-[1.3px] text-white shadow-[0_6px_18px_rgba(81,35,45,0.13)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#B89559] hover:shadow-lg"
                    >
                        Discover Gift Cards

                        <ArrowRight
                            size={14}
                            className="transition-transform duration-300 group-hover:translate-x-1"
                        />
                    </Link>
                </div>

                <div className="mb-5 flex items-center justify-between border-b border-[#E9E0D4] pb-3">
                    <div className="flex items-center gap-2.5">
                        <span className="h-5 w-[3px] rounded-full bg-[#B89559]" />

                        <h3 className="font-serif text-base font-semibold text-[#51232D] sm:text-lg">
                            Find the Perfect Gift
                        </h3>
                    </div>

                    {!loading && !error && products.length > 0 && (
                        <span className="text-[9px] font-semibold uppercase tracking-[1px] text-[#92877B] sm:text-[10px]">
                            {products.length} Collections
                        </span>
                    )}
                </div>

                {loading && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-6">
                        {Array.from({ length: 8 }).map((_, index) => (
                            <div
                                key={index}
                                className="animate-pulse overflow-hidden rounded-xl border border-[#EAE1D6] bg-white p-2 sm:rounded-2xl sm:p-3"
                            >
                                <div className="aspect-[4/3] rounded-lg bg-[#EEE8DF]" />

                                <div className="mx-auto mt-3 h-3 w-3/4 rounded-full bg-[#EAE3D9]" />

                                <div className="mx-auto mt-2 h-2 w-1/2 rounded-full bg-[#EEE8DF]" />
                            </div>
                        ))}
                    </div>
                )}

                {!loading && error && (
                    <div className="rounded-2xl border border-red-100 bg-white px-5 py-12 text-center shadow-sm">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FBF1EF] text-[#A75C50]">
                            <Gift size={24} strokeWidth={1.5} />
                        </div>

                        <h3 className="mt-4 font-serif text-lg font-semibold text-[#51232D]">
                            Unable to Load Gift Cards
                        </h3>

                        <p className="mt-2 text-xs text-gray-500">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={handleRetry}
                            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#51232D] px-5 py-2.5 text-[10px] font-bold uppercase tracking-wider text-white transition hover:bg-[#B89559]"
                        >
                            <RefreshCw size={13} />
                            Try Again
                        </button>
                    </div>
                )}

                {!loading && !error && products.length > 0 && (
                    <div className="grid grid-cols-2 items-start gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-6">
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
                                    className="group block min-w-0"
                                >
                                    <div className="overflow-hidden rounded-xl border border-[#EAE1D6] bg-white p-2 shadow-[0_3px_12px_rgba(81,35,45,0.04)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#DCC18F] group-hover:shadow-[0_10px_24px_rgba(81,35,45,0.10)] sm:rounded-2xl sm:p-3">
                                        <ProductImage
                                            product={product}
                                            name={name}
                                        />

                                        <div className="px-1 pb-1 pt-2.5 text-center sm:pt-3">
                                            <h3 className="line-clamp-1 text-[11px] font-semibold leading-4 text-[#3D3330] transition-colors duration-300 group-hover:text-[#8A5B35] sm:text-sm sm:leading-5">
                                                {name}
                                            </h3>

                                            <div className="mt-1.5 flex items-center justify-center gap-1.5">
                                                <span className="h-px w-3 bg-[#DCC18F]" />

                                                <span className="text-[7px] font-semibold uppercase tracking-[1px] text-[#A38A69] sm:text-[8px]">
                                                    Thoughtfully Chosen
                                                </span>

                                                <span className="h-px w-3 bg-[#DCC18F]" />
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}

                {!loading && !error && products.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[#E5D8C7] bg-white/70 px-5 py-12 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F6EFE4] text-[#B89559]">
                            <Gift size={27} strokeWidth={1.4} />
                        </div>

                        <h3 className="mt-4 font-serif text-lg font-semibold text-[#51232D]">
                            Something Special Is Coming
                        </h3>

                        <p className="mt-2 text-xs text-[#82796F]">
                            Our gift card collection will be available soon.
                        </p>
                    </div>
                )}

                <div className="mt-6 grid grid-cols-3 gap-2 border-t border-[#E9E0D4] pt-4 sm:mt-8 sm:gap-5 sm:pt-5">
                    <div className="flex flex-col items-center justify-center gap-1.5 text-center sm:flex-row sm:gap-2.5">
                        <Gift
                            size={15}
                            className="text-[#B89559]"
                            strokeWidth={1.5}
                        />

                        <span className="text-[8px] font-semibold text-[#655A50] sm:text-[11px]">
                            Thoughtful Gifting
                        </span>
                    </div>

                    <div className="flex flex-col items-center justify-center gap-1.5 text-center sm:flex-row sm:gap-2.5">
                        <ShieldCheck
                            size={15}
                            className="text-[#B89559]"
                            strokeWidth={1.5}
                        />

                        <span className="text-[8px] font-semibold text-[#655A50] sm:text-[11px]">
                            Secure Shopping
                        </span>
                    </div>

                    <div className="flex flex-col items-center justify-center gap-1.5 text-center sm:flex-row sm:gap-2.5">
                        <Heart
                            size={15}
                            className="text-[#B89559]"
                            strokeWidth={1.5}
                        />

                        <span className="text-[8px] font-semibold text-[#655A50] sm:text-[11px]">
                            Made With Care
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
}
