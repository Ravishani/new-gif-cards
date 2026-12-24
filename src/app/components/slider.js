
"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import { ChevronLeft, ChevronRight } from "lucide-react";

import "swiper/css";
import "swiper/css/pagination";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_BASE = API_URL.replace(/\/api$/, "");

const getImageUrl = (image) => {
    if (!image) return "";

    if (/^https?:\/\//i.test(image)) return image;

    return `${API_BASE}/${image.replace(/^\/+/, "")}`;
};

export default function Slider() {
    const swiperRef = useRef(null);
    const [banners, setBanners] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const controller = new AbortController();

        const fetchSliders = async () => {
            try {
                const response = await fetch(
                    `${API_URL}/api/home-sliders/active`,
                    {
                        method: "GET",
                        cache: "no-store",
                        signal: controller.signal,
                    }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(result.message || "Unable to fetch sliders");
                }

                setBanners(
                    (result.sliders || [])
                        .filter(
                            (slider) =>
                                slider.status === "active" && slider.image
                        )
                        .sort(
                            (a, b) =>
                                (a.sortOrder || 0) - (b.sortOrder || 0)
                        )
                );
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Home Slider Error:", error);
                    setBanners([]);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchSliders();

        return () => controller.abort();
    }, []);

    if (loading) {
        return (
            <section className="w-full bg-[#F8F5EF] py-4 sm:py-6">
                <div className="mx-auto max-w-[1400px] px-3 sm:px-6 lg:px-8">
                    <div className="h-[125px] w-full animate-pulse rounded-xl bg-[#E9DFD2] sm:h-[190px] md:h-[220px] lg:h-[250px]" />
                </div>
            </section>
        );
    }

    if (!banners.length) return null;

    return (
        <section className="w-full overflow-hidden bg-[#F8F5EF] py-4 sm:py-6">
            <div className="mx-auto w-full max-w-[1400px] px-3 sm:px-6 lg:px-8">

                <div className="group relative">

                    <Swiper
                        modules={[Autoplay, Pagination]}
                        onSwiper={(swiper) => {
                            swiperRef.current = swiper;
                        }}
                        loop={banners.length > 1}
                        speed={800}
                        spaceBetween={12}
                        slidesPerView={1.08}
                        centeredSlides={false}
                        grabCursor={banners.length > 1}
                        autoplay={
                            banners.length > 1
                                ? {
                                      delay: 3500,
                                      disableOnInteraction: false,
                                      pauseOnMouseEnter: true,
                                  }
                                : false
                        }
                        pagination={{
                            clickable: true,
                            el: ".banner-pagination",
                        }}
                        breakpoints={{
                            480: {
                                slidesPerView: 1.5,
                                spaceBetween: 14,
                            },
                            640: {
                                slidesPerView: 2,
                                spaceBetween: 16,
                            },
                            900: {
                                slidesPerView: 3,
                                spaceBetween: 18,
                            },
                            1200: {
                                slidesPerView: 3,
                                spaceBetween: 20,
                            },
                        }}
                        className="banner-swiper !overflow-hidden !py-2"
                    >
                        {banners.map((banner) => (
                            <SwiperSlide key={banner._id}>
                                <Link
                                    href={banner.link || "/gift-cards"}
                                    className="group/card relative block overflow-hidden rounded-xl border border-[#E9DFD2] bg-white shadow-sm transition-all duration-300 hover:border-[#B89559] hover:shadow-lg sm:rounded-2xl"
                                >
                                    <img
                                        src={getImageUrl(banner.image)}
                                        alt={
                                            banner.alt ||
                                            "Gift card promotional banner"
                                        }
                                        loading="lazy"
                                        className="h-[125px] w-full object-cover transition-transform duration-700 ease-out group-hover/card:scale-[1.04] min-[380px]:h-[140px] sm:h-[190px] md:h-[220px] lg:h-[250px]"
                                    />
                                </Link>
                            </SwiperSlide>
                        ))}
                    </Swiper>

                    {banners.length > 1 && (
                        <>
                            <button
                                type="button"
                                onClick={() => swiperRef.current?.slidePrev()}
                                aria-label="Previous banner"
                                className="absolute left-2 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E9DFD2] bg-white/95 text-[#51232D] opacity-0 shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-110 hover:border-[#51232D] hover:bg-[#51232D] hover:text-white group-hover:opacity-100 focus-visible:opacity-100 max-sm:opacity-100 sm:-left-4 sm:h-10 sm:w-10"
                            >
                                <ChevronLeft size={21} strokeWidth={2.2} />
                            </button>

                            <button
                                type="button"
                                onClick={() => swiperRef.current?.slideNext()}
                                aria-label="Next banner"
                                className="absolute right-2 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E9DFD2] bg-white/95 text-[#51232D] opacity-0 shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-110 hover:border-[#51232D] hover:bg-[#51232D] hover:text-white group-hover:opacity-100 focus-visible:opacity-100 max-sm:opacity-100 sm:-right-4 sm:h-10 sm:w-10"
                            >
                                <ChevronRight size={21} strokeWidth={2.2} />
                            </button>
                        </>
                    )}
                </div>

                {banners.length > 1 && (
                    <div className="banner-pagination mt-3 flex items-center justify-center gap-2 sm:mt-4 [&_.swiper-pagination-bullet]:!m-0 [&_.swiper-pagination-bullet]:!h-2 [&_.swiper-pagination-bullet]:!w-2 [&_.swiper-pagination-bullet]:!rounded-full [&_.swiper-pagination-bullet]:!bg-[#DCC18F] [&_.swiper-pagination-bullet]:!opacity-80 [&_.swiper-pagination-bullet]:!transition-all [&_.swiper-pagination-bullet-active]:!w-7 [&_.swiper-pagination-bullet-active]:!bg-[#51232D] [&_.swiper-pagination-bullet-active]:!opacity-100" />
                )}

            </div>
        </section>
    );
}
