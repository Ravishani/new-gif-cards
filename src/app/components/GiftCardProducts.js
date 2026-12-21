
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Gift,
    RefreshCw,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const PRODUCTS_ENDPOINT = `${API_URL}/api/products`;
const CATEGORIES_ENDPOINT = `${API_URL}/api/categories`;

const AUTOPLAY_DELAY = 3000;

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

const extractData = (result, keys = []) => {
    if (Array.isArray(result)) return result;

    for (const key of keys) {
        if (Array.isArray(result?.[key])) {
            return result[key];
        }
    }

    return [];
};

const getCategoryIds = (product) => {
    const ids = [
        product?.categoryId,
        ...(Array.isArray(product?.categoryIds)
            ? product.categoryIds
            : []),
    ];

    return [
        ...new Set(
            ids
                .filter(Boolean)
                .map((id) =>
                    String(
                        typeof id === "object"
                            ? id._id || id.id
                            : id
                    )
                )
        ),
    ];
};

const isActiveProduct = (product) => {
    if (!product.status) return true;

    return String(product.status).toLowerCase() === "active";
};

const isActiveCategory = (category) => {
    if (category.status === undefined || category.status === null) {
        return true;
    }

    const status = String(category.status).toLowerCase();

    return (
        status === "active" ||
        status === "1" ||
        status === "true"
    );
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
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_45%,transparent)] bg-white/50 sm:h-12 sm:w-12">
                        <Gift size={23} strokeWidth={1.3} />
                    </div>

                    <span className="mt-2 text-[8px] font-bold tracking-[2px]">
                        TRANZIFT
                    </span>
                </div>
            )}

            <div className="absolute left-2 top-2 z-10 flex items-center gap-1 rounded-full border border-white/70 bg-white/90 px-2 py-1 shadow-sm backdrop-blur-sm">
                <Gift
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
    const [categories, setCategories] = useState([]);
    const [activeCategory, setActiveCategory] = useState("all");
    const [loading, setLoading] = useState(true);
    const [categoryLoading, setCategoryLoading] = useState(true);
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

            const productList = extractData(result, [
                "data",
                "products",
            ]);

            setProducts(productList.filter(isActiveProduct));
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

    const fetchCategories = useCallback(async (signal) => {
        try {
            setCategoryLoading(true);

            const response = await fetch(CATEGORIES_ENDPOINT, {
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
                    result.message || "Unable to fetch categories"
                );
            }

            const categoryList = extractData(result, [
                "data",
                "categories",
            ]);

            setCategories(categoryList.filter(isActiveCategory));
        } catch (err) {
            if (err.name === "AbortError") return;

            console.error("Categories API Error:", err);
            setCategories([]);
        } finally {
            if (!signal?.aborted) {
                setCategoryLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        fetchProducts(controller.signal);
        fetchCategories(controller.signal);

        return () => controller.abort();
    }, [fetchProducts, fetchCategories]);

    const availableCategories = useMemo(() => {
        return categories.filter((category) => {
            const categoryId = String(
                category._id || category.id || ""
            );

            if (!categoryId) return false;

            return products.some((product) =>
                getCategoryIds(product).includes(categoryId)
            );
        });
    }, [categories, products]);

    const visibleProducts = useMemo(() => {
        if (activeCategory === "all") {
            return products;
        }

        return products.filter((product) =>
            getCategoryIds(product).includes(String(activeCategory))
        );
    }, [products, activeCategory]);

    useEffect(() => {
        if (
            activeCategory !== "all" &&
            !availableCategories.some(
                (category) =>
                    String(category._id || category.id) === activeCategory
            )
        ) {
            setActiveCategory("all");
        }
    }, [activeCategory, availableCategories]);

    const enableLoop = visibleProducts.length > 4;
    const enableAutoplay = visibleProducts.length > 4;

    const handleAutoplayProgress = (swiper, timeLeft, progress) => {
        if (!swiper.pagination?.el) return;

        const activeFill = swiper.pagination.el.querySelector(
            ".swiper-pagination-bullet-active .gift-card-dot-fill"
        );

        if (activeFill) {
            const percentage = Math.max(
                0,
                Math.min(100, (1 - progress) * 100)
            );

            activeFill.style.width = `${percentage}%`;
        }
    };

    const resetPaginationProgress = (swiper) => {
        if (!swiper.pagination?.el) return;

        const fills = swiper.pagination.el.querySelectorAll(
            ".gift-card-dot-fill"
        );

        fills.forEach((fill) => {
            fill.style.width = "0%";
        });
    };

    const handleCategoryChange = (categoryId) => {
        setActiveCategory(categoryId);
    };

    const retryFetch = () => {
        fetchProducts();
        fetchCategories();
    };

    return (
        <section className="relative overflow-hidden bg-[var(--website-surface,#FFFFFF)] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <div className="mx-auto max-w-7xl">
                <div className="mb-7 flex items-end justify-between gap-4 sm:mb-9">
                    <div>
                        <span className="mb-2 inline-block text-[10px] font-bold uppercase tracking-[2.5px] text-[var(--website-secondary,#B89559)]">
                            Made For Every Occasion
                        </span>

                        <h2 className="font-serif text-2xl font-semibold tracking-tight text-[var(--website-primary,#51232D)] sm:text-3xl">
                            Explore Gift Cards
                        </h2>

                        <p className="mt-2 max-w-md text-xs leading-5 text-[color-mix(in_srgb,var(--website-text,#35151D)_58%,white)] sm:text-sm">
                            Find something special for every celebration and every person you love.
                        </p>
                    </div>

                    <Link
                        href="/gift-cards"
                        className="group mb-1 flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[var(--website-primary,#51232D)] transition-colors hover:text-[var(--website-secondary,#B89559)] sm:text-sm"
                    >
                        View All

                        <ArrowRight
                            size={15}
                            className="transition-transform duration-300 group-hover:translate-x-1"
                        />
                    </Link>
                </div>

                {!categoryLoading && !loading && availableCategories.length > 0 && (
                    <div className="mb-7 overflow-x-auto scrollbar-hide">
                        <div className="flex w-max min-w-full items-center gap-2 border-b border-[color-mix(in_srgb,var(--website-secondary,#B89559)_18%,white)] pb-3">
                            <button
                                type="button"
                                onClick={() => handleCategoryChange("all")}
                                className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-semibold transition-all duration-300 ${
                                    activeCategory === "all"
                                        ? "bg-[var(--website-primary,#51232D)] text-white shadow-md"
                                        : "border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_30%,white)] bg-[var(--website-surface,#FFFFFF)] text-[var(--website-text,#35151D)] hover:border-[var(--website-secondary,#B89559)] hover:text-[var(--website-primary,#51232D)]"
                                }`}
                            >
                                All Gift Cards
                            </button>

                            {availableCategories.map((category) => {
                                const categoryId = String(
                                    category._id || category.id
                                );

                                const categoryName =
                                    category.name ||
                                    category.category_name ||
                                    category.title ||
                                    "Category";

                                const isActive =
                                    activeCategory === categoryId;

                                return (
                                    <button
                                        key={categoryId}
                                        type="button"
                                        onClick={() =>
                                            handleCategoryChange(categoryId)
                                        }
                                        className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-semibold transition-all duration-300 ${
                                            isActive
                                                ? "bg-[var(--website-primary,#51232D)] text-white shadow-md"
                                                : "border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_30%,white)] bg-[var(--website-surface,#FFFFFF)] text-[var(--website-text,#35151D)] hover:border-[var(--website-secondary,#B89559)] hover:text-[var(--website-primary,#51232D)]"
                                        }`}
                                    >
                                        {categoryName}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {(loading || categoryLoading) && (
                    <div className="mb-7 flex gap-2 overflow-hidden">
                        {[1, 2, 3, 4].map((item) => (
                            <div
                                key={item}
                                className="h-10 w-28 shrink-0 animate-pulse rounded-full bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_12%,white)]"
                            />
                        ))}
                    </div>
                )}

                {loading && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
                        {[1, 2, 3, 4].map((item) => (
                            <div
                                key={item}
                                className="animate-pulse overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_20%,white)] bg-[var(--website-surface,#FFFFFF)] p-2 sm:rounded-2xl sm:p-3"
                            >
                                <div className="h-[125px] rounded-lg bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_12%,white)] sm:h-[155px] lg:h-[175px]" />

                                <div className="mx-auto mt-4 h-3 w-3/4 rounded bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_10%,white)]" />
                            </div>
                        ))}
                    </div>
                )}

                {!loading && error && (
                    <div className="rounded-2xl border border-red-100 bg-[var(--website-background,#F8F5EF)] px-5 py-12 text-center">
                        <Gift
                            size={36}
                            className="mx-auto text-red-400"
                        />

                        <h3 className="mt-3 text-sm font-semibold text-[var(--website-primary,#51232D)]">
                            Unable to load gift cards
                        </h3>

                        <p className="mt-2 text-xs text-[color-mix(in_srgb,var(--website-text,#35151D)_58%,white)]">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={retryFetch}
                            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--website-primary,#51232D)] px-5 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
                        >
                            <RefreshCw size={13} />
                            Try Again
                        </button>
                    </div>
                )}

                {!loading && !error && visibleProducts.length > 0 && (
                    <div className="gift-carousel relative px-1 sm:px-2">
                        <Swiper
                            key={activeCategory}
                            modules={[
                                Autoplay,
                                Navigation,
                                Pagination,
                            ]}
                            loop={enableLoop}
                            speed={650}
                            slidesPerView={2}
                            slidesPerGroup={1}
                            spaceBetween={12}
                            watchOverflow={true}
                            grabCursor={true}
                            autoplay={
                                enableAutoplay
                                    ? {
                                        delay: AUTOPLAY_DELAY,
                                        disableOnInteraction: false,
                                        pauseOnMouseEnter: true,
                                    }
                                    : false
                            }
                            navigation={
                                enableLoop
                                    ? {
                                        prevEl: ".gift-swiper-prev",
                                        nextEl: ".gift-swiper-next",
                                    }
                                    : false
                            }
                            pagination={
                                enableLoop
                                    ? {
                                        clickable: true,
                                        renderBullet: (index, className) => `
                                            <span class="${className} gift-card-dot">
                                                <span class="gift-card-dot-fill"></span>
                                            </span>
                                        `,
                                    }
                                    : false
                            }
                            onAutoplayTimeLeft={handleAutoplayProgress}
                            onSlideChange={resetPaginationProgress}
                            breakpoints={{
                                640: {
                                    slidesPerView: 3,
                                    slidesPerGroup: 1,
                                    spaceBetween: 18,
                                },
                                1024: {
                                    slidesPerView: 4,
                                    slidesPerGroup: 1,
                                    spaceBetween: 22,
                                },
                            }}
                            className="gift-card-swiper !pb-10"
                        >
                            {visibleProducts.map((product, index) => {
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
                                    <SwiperSlide key={id}>
                                        <Link
                                            href={href}
                                            title={name}
                                            className="group block min-w-0 text-center"
                                        >
                                            <div className="h-full overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_22%,white)] bg-[var(--website-surface,#FFFFFF)] p-2 shadow-[0_3px_12px_rgba(81,35,45,0.04)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[var(--website-accent,#DCC18F)] group-hover:shadow-[0_10px_24px_rgba(81,35,45,0.10)] sm:rounded-2xl sm:p-3">
                                                <ProductImage
                                                    product={product}
                                                    name={name}
                                                />

                                                <div className="px-1 pb-1 pt-2.5 sm:pt-3">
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
                                    </SwiperSlide>
                                );
                            })}
                        </Swiper>

                        {enableLoop && (
                            <>
                                <button
                                    type="button"
                                    aria-label="Previous gift cards"
                                    className="gift-swiper-prev absolute left-0 top-[40%] z-20 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_30%,white)] bg-[var(--website-surface,#FFFFFF)] text-[var(--website-primary,#51232D)] shadow-lg transition-all duration-300 hover:scale-110 hover:bg-[var(--website-primary,#51232D)] hover:text-white sm:h-10 sm:w-10"
                                >
                                    <ChevronLeft size={19} />
                                </button>

                                <button
                                    type="button"
                                    aria-label="Next gift cards"
                                    className="gift-swiper-next absolute right-0 top-[40%] z-20 flex h-8 w-8 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_30%,white)] bg-[var(--website-surface,#FFFFFF)] text-[var(--website-primary,#51232D)] shadow-lg transition-all duration-300 hover:scale-110 hover:bg-[var(--website-primary,#51232D)] hover:text-white sm:h-10 sm:w-10"
                                >
                                    <ChevronRight size={19} />
                                </button>
                            </>
                        )}
                    </div>
                )}

                {!loading && !error && visibleProducts.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[color-mix(in_srgb,var(--website-secondary,#B89559)_35%,white)] py-14 text-center">
                        <Gift
                            size={38}
                            className="mx-auto text-[var(--website-secondary,#B89559)]"
                        />

                        <h3 className="mt-3 text-sm font-semibold text-[var(--website-primary,#51232D)]">
                            No gift cards available
                        </h3>

                        <p className="mt-1 text-xs text-[color-mix(in_srgb,var(--website-text,#35151D)_58%,white)]">
                            {activeCategory === "all"
                                ? "Please check again later."
                                : "No products available in this category."}
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}
