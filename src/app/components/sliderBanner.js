
"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import { ChevronLeft, ChevronRight } from "lucide-react";

import "swiper/css";
import "swiper/css/pagination";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "").replace(/\/api$/, "");

const API_ENDPOINT = `${API_URL}/api/banners`;

// Banner controls
const showNavigation = false;
const showDots = false;

const getImageUrl = (image) => {
    if (!image) return "";

    if (/^https?:\/\//i.test(image)) {
        return image;
    }

    return `${API_URL}/${String(image).replace(/^\/+/, "")}`;
};

export default function SliderBanner() {
    const [mounted, setMounted] = useState(false);
    const [banners, setBanners] = useState([]);
    const [loading, setLoading] = useState(true);

    const swiperRef = useRef(null);

    useEffect(() => {
        setMounted(true);

        const fetchBanners = async () => {
            try {
                const response = await fetch(API_ENDPOINT, {
                    method: "GET",
                    headers: {
                        Accept: "application/json",
                    },
                    cache: "no-store",
                });

                if (!response.ok) {
                    throw new Error("Unable to fetch banners");
                }

                const result = await response.json();

                const bannerList = Array.isArray(result)
                    ? result
                    : result.banners || result.data?.banners || result.data || [];

                const activeBanners = bannerList
                    .filter(
                        (banner) =>
                            banner.status === "active" && banner.desktopImage
                    )
                    .sort(
                        (a, b) =>
                            Number(a.sortOrder || 0) -
                            Number(b.sortOrder || 0)
                    );

                setBanners(activeBanners);
            } catch (error) {
                console.error("Banner fetch error:", error);
                setBanners([]);
            } finally {
                setLoading(false);
            }
        };

        fetchBanners();
    }, []);

    const renderBanner = (banner, index, priority = false) => {
        const desktopImage = getImageUrl(banner.desktopImage);

        const mobileImage = getImageUrl(
            banner.mobileImage || banner.desktopImage
        );

        const bannerLink = banner.link || "/";

        return (
            <Link
                href={bannerLink}
                className="block w-full"
                aria-label={banner.alt || "Explore banner"}
            >
                <picture className="block w-full">
                    {mobileImage && (
                        <source
                            media="(max-width: 639px)"
                            srcSet={mobileImage}
                        />
                    )}

                    <img
                        src={desktopImage}
                        alt={banner.alt || "Website Banner"}
                        loading={priority ? "eager" : "lazy"}
                        fetchPriority={priority ? "high" : "auto"}
                        decoding="async"
                        className="block h-auto w-full object-cover"
                    />
                </picture>
            </Link>
        );
    };

    if (loading || !mounted) {
        return (
            <section className="w-full overflow-hidden bg-[#F8F5EF]">
                <div className="aspect-[16/6] w-full animate-pulse bg-[#EDE5D9] max-sm:aspect-[4/5]" />
            </section>
        );
    }

    if (!banners.length) {
        return null;
    }

    if (banners.length === 1) {
        return (
            <section className="w-full overflow-hidden">
                {renderBanner(banners[0], 0, true)}
            </section>
        );
    }

    return (
        <section className="banner-carousel group relative w-full overflow-hidden">
            <Swiper
                modules={[Autoplay, Pagination]}
                onSwiper={(swiper) => {
                    swiperRef.current = swiper;
                }}
                loop={banners.length > 1}
                speed={900}
                autoplay={{
                    delay: 4000,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                }}
                pagination={
                    showDots
                        ? {
                              clickable: true,
                          }
                        : false
                }
                className="banner-swiper w-full"
            >
                {banners.map((banner, index) => (
                    <SwiperSlide key={banner._id || banner.id || index}>
                        {renderBanner(banner, index, index === 0)}
                    </SwiperSlide>
                ))}
            </Swiper>

            {showNavigation && (
                <>
                    <button
                        type="button"
                        onClick={() => swiperRef.current?.slidePrev()}
                        aria-label="Previous banner"
                        className="absolute left-2 top-1/2 z-20 flex h-8 w-8 -translate-x-3 -translate-y-1/2 items-center justify-center rounded-full border border-[#DCC18F]/70 bg-white/95 text-[#51232D] opacity-0 shadow-lg transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 hover:scale-110 hover:border-[#B89559] hover:bg-[#51232D] hover:text-white sm:left-3 sm:h-10 sm:w-10 md:left-5 md:h-11 md:w-11 lg:left-6 lg:h-12 lg:w-12 max-sm:translate-x-0 max-sm:opacity-100"
                    >
                        <ChevronLeft size={20} strokeWidth={2.2} />
                    </button>

                    <button
                        type="button"
                        onClick={() => swiperRef.current?.slideNext()}
                        aria-label="Next banner"
                        className="absolute right-2 top-1/2 z-20 flex h-8 w-8 translate-x-3 -translate-y-1/2 items-center justify-center rounded-full border border-[#DCC18F]/70 bg-white/95 text-[#51232D] opacity-0 shadow-lg transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 hover:scale-110 hover:border-[#B89559] hover:bg-[#51232D] hover:text-white sm:right-3 sm:h-10 sm:w-10 md:right-5 md:h-11 md:w-11 lg:right-6 lg:h-12 lg:w-12 max-sm:translate-x-0 max-sm:opacity-100"
                    >
                        <ChevronRight size={20} strokeWidth={2.2} />
                    </button>
                </>
            )}
        </section>
    );
}
