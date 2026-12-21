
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
    RefreshCw,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Home,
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

const normalizeSlug = (value) => {
    return String(value || "")
        .trim()
        .toLowerCase()
        .replace(/&/g, "and")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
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

const getCategorySlug = (category) => {
    return normalizeSlug(
        category?.url ||
        category?.slug ||
        category?.category_slug ||
        category?.name ||
        category?.category_name ||
        category?.title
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
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_45%,transparent)] bg-white/40 sm:h-12 sm:w-12">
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

export default function CategoryPageClient({ slug }) {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchData = useCallback(async (signal) => {
        try {
            setLoading(true);
            setError("");

            const [productsResponse, categoriesResponse] =
                await Promise.all([
                    fetch(PRODUCTS_ENDPOINT, {
                        method: "GET",
                        headers: {
                            Accept: "application/json",
                        },
                        cache: "no-store",
                        signal,
                    }),

                    fetch(CATEGORIES_ENDPOINT, {
                        method: "GET",
                        headers: {
                            Accept: "application/json",
                        },
                        cache: "no-store",
                        signal,
                    }),
                ]);

            const [productResult, categoryResult] =
                await Promise.all([
                    productsResponse.json(),
                    categoriesResponse.json(),
                ]);

            if (
                !productsResponse.ok ||
                productResult.success === false
            ) {
                throw new Error(
                    productResult.message || "Unable to fetch products."
                );
            }

            if (
                !categoriesResponse.ok ||
                categoryResult.success === false
            ) {
                throw new Error(
                    categoryResult.message || "Unable to fetch categories."
                );
            }

            const productList = extractData(productResult, [
                "data",
                "products",
            ]);

            const categoryList = extractData(categoryResult, [
                "data",
                "categories",
            ]);

            if (signal?.aborted) return;

            setProducts(productList.filter(isActiveProduct));
            setCategories(categoryList.filter(isActiveCategory));

        } catch (err) {
            if (err.name === "AbortError") return;

            console.error("Category Page API Error:", err);

            setError(err.message || "Something went wrong.");
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        fetchData(controller.signal);

        return () => controller.abort();
    }, [fetchData]);

    const currentCategory = useMemo(() => {
        if (!slug) return null;

        const currentSlug = normalizeSlug(slug);

        return categories.find(
            (category) => getCategorySlug(category) === currentSlug
        ) || null;
    }, [categories, slug]);

    const categoryProducts = useMemo(() => {
        if (!currentCategory) return [];

        const categoryId = String(
            currentCategory._id || currentCategory.id || ""
        );

        return products.filter((product) =>
            getCategoryIds(product).includes(categoryId)
        );
    }, [products, currentCategory]);

    const enableLoop = categoryProducts.length > 4;
    const enableAutoplay = categoryProducts.length > 4;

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

    const retryFetch = () => {
        fetchData();
    };

    const categoryName =
        currentCategory?.name ||
        currentCategory?.category_name ||
        currentCategory?.title ||
        String(slug || "").replace(/-/g, " ");

    return (
        <main className="min-h-screen bg-[var(--website-surface,#FFFFFF)]">

            <section className="relative overflow-hidden border-b border-[color-mix(in_srgb,var(--website-secondary,#B89559)_20%,white)] bg-[var(--website-background,#F8F5EF)]">
                <div className="pointer-events-none absolute -right-20 -top-32 h-72 w-72 rounded-full bg-[color-mix(in_srgb,var(--website-accent,#DCC18F)_20%,transparent)] blur-3xl" />

                <div className="relative mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8 lg:py-12">

                    <div className="mb-6 flex flex-wrap items-center gap-2 text-[11px] text-[color-mix(in_srgb,var(--website-text,#35151D)_50%,white)]">
                        <Link
                            href="/"
                            className="flex items-center gap-1 transition hover:text-[var(--website-primary,#51232D)]"
                        >
                            <Home size={13} />
                            Home
                        </Link>

                        <ChevronRight size={12} />

                        <Link
                            href="/categories"
                            className="transition hover:text-[var(--website-primary,#51232D)]"
                        >
                            Categories
                        </Link>

                        <ChevronRight size={12} />

                        <span className="font-semibold capitalize text-[var(--website-primary,#51232D)]">
                            {categoryName}
                        </span>
                    </div>

                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

                        <div>
                            <span className="mb-2 inline-block text-[10px] font-bold uppercase tracking-[2.5px] text-[var(--website-secondary,#B89559)]">
                                Made For Every Occasion
                            </span>

                            <h1 className="font-serif text-3xl font-semibold capitalize tracking-tight text-[var(--website-primary,#51232D)] sm:text-4xl lg:text-5xl">
                                {categoryName}
                            </h1>

                            <p className="mt-3 max-w-lg text-xs leading-6 text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,white)] sm:text-sm">
                                Discover something special from our exclusive {categoryName} gift card collection.
                            </p>
                        </div>

                        {!loading && currentCategory && (
                            <div className="flex w-fit items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_30%,white)] bg-[var(--website-surface,#FFFFFF)] px-4 py-2">
                                <Gift
                                    size={15}
                                    className="text-[var(--website-secondary,#B89559)]"
                                />

                                <span className="text-xs font-semibold text-[var(--website-primary,#51232D)]">
                                    {categoryProducts.length} Products
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <section className="relative overflow-hidden bg-[var(--website-surface,#FFFFFF)] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
                <div className="mx-auto max-w-7xl">

                    <div className="mb-7 flex items-end justify-between gap-4 sm:mb-9">
                        <div>
                            <span className="mb-2 inline-block text-[10px] font-bold uppercase tracking-[2.5px] text-[var(--website-secondary,#B89559)]">
                                Handpicked For You
                            </span>

                            <h2 className="font-serif text-2xl font-semibold tracking-tight text-[var(--website-primary,#51232D)] sm:text-3xl">
                                {categoryName} Collection
                            </h2>

                            <p className="mt-2 max-w-md text-xs leading-5 text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,white)] sm:text-sm">
                                Explore our thoughtfully selected gift cards.
                            </p>
                        </div>

                        <Link
                            href="/gift-cards"
                            className="group mb-1 flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[var(--website-primary,#51232D)] transition-colors hover:text-[var(--website-secondary,#B89559)] sm:text-sm"
                        >
                            All Gift Cards

                            <ArrowRight
                                size={15}
                                className="transition-transform duration-300 group-hover:translate-x-1"
                            />
                        </Link>
                    </div>

                    {loading && (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
                            {[1, 2, 3, 4].map((item) => (
                                <div
                                    key={item}
                                    className="animate-pulse overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_20%,white)] bg-[var(--website-surface,#FFFFFF)] p-2 sm:rounded-2xl sm:p-3"
                                >
                                    <div className="h-[125px] rounded-lg bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_12%,white)] sm:h-[155px] lg:h-[175px]" />

                                    <div className="mx-auto mt-3 h-3 w-3/4 rounded bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_15%,white)]" />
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
                                Unable to load products
                            </h3>

                            <p className="mt-2 text-xs text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,white)]">
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={retryFetch}
                                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--website-primary,#51232D)] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--website-secondary,#B89559)]"
                            >
                                <RefreshCw size={13} />
                                Try Again
                            </button>
                        </div>
                    )}

                    {!loading && !error && !currentCategory && (
                        <div className="rounded-2xl border border-dashed border-[color-mix(in_srgb,var(--website-secondary,#B89559)_35%,white)] py-16 text-center">
                            <Gift
                                size={42}
                                className="mx-auto text-[var(--website-secondary,#B89559)]"
                            />

                            <h3 className="mt-4 text-lg font-semibold text-[var(--website-primary,#51232D)]">
                                Category Not Found
                            </h3>

                            <p className="mt-2 text-xs text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,white)]">
                                We couldn't find this category.
                            </p>

                            <Link
                                href="/"
                                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--website-primary,#51232D)] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--website-secondary,#B89559)]"
                            >
                                Back to Home
                                <ArrowRight size={14} />
                            </Link>
                        </div>
                    )}

                    {!loading &&
                        !error &&
                        currentCategory &&
                        categoryProducts.length > 0 && (
                            <div className="gift-carousel relative px-1 sm:px-2">

                                <Swiper
                                    key={String(currentCategory._id || currentCategory.id)}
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
                                                prevEl: ".category-swiper-prev",
                                                nextEl: ".category-swiper-next",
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
                                    {categoryProducts.map((product, index) => {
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
                                            aria-label="Previous products"
                                            className="category-swiper-prev absolute left-0 top-[40%] z-20 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_30%,white)] bg-[var(--website-surface,#FFFFFF)] text-[var(--website-primary,#51232D)] shadow-lg transition-all duration-300 hover:scale-110 hover:bg-[var(--website-primary,#51232D)] hover:text-white sm:h-10 sm:w-10"
                                        >
                                            <ChevronLeft size={19} />
                                        </button>

                                        <button
                                            type="button"
                                            aria-label="Next products"
                                            className="category-swiper-next absolute right-0 top-[40%] z-20 flex h-8 w-8 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_30%,white)] bg-[var(--website-surface,#FFFFFF)] text-[var(--website-primary,#51232D)] shadow-lg transition-all duration-300 hover:scale-110 hover:bg-[var(--website-primary,#51232D)] hover:text-white sm:h-10 sm:w-10"
                                        >
                                            <ChevronRight size={19} />
                                        </button>
                                    </>
                                )}
                            </div>
                        )}

                    {!loading &&
                        !error &&
                        currentCategory &&
                        categoryProducts.length === 0 && (
                            <div className="rounded-2xl border border-dashed border-[color-mix(in_srgb,var(--website-secondary,#B89559)_35%,white)] py-14 text-center">
                                <Gift
                                    size={38}
                                    className="mx-auto text-[var(--website-secondary,#B89559)]"
                                />

                                <h3 className="mt-3 text-sm font-semibold text-[var(--website-primary,#51232D)]">
                                    No Gift Cards Available
                                </h3>

                                <p className="mt-1 text-xs text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,white)]">
                                    There are currently no products in this category.
                                </p>
                            </div>
                        )}
                </div>
            </section>
        </main>
    );
}
