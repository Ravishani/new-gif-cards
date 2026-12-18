
"use client";

import React, { useRef, Suspense } from "react";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import { ChevronLeft, ChevronRight } from "lucide-react";

import "swiper/css";
import "swiper/css/pagination";

const banners = [
    {
        id: 1,
        link: "/gift-cards",
        image: "/Flights.png",
    },
    {
        id: 2,
        link: "/gift-cards",
        image: "/Borosil.png",
    },
    {
        id: 3,
        link: "/gift-cards",
        image: "/Samsung.png",
    },
    {
        id: 4,
        link: "/gift-cards",
        image: "/Amazon.png",
    },
    {
        id: 5,
        link: "/gift-cards",
        image: "/Samsung.png",
    },
];

export default function Slider() {
    const swiperRef = useRef(null);

    return (
        <section className="w-full bg-[#F8F5EF] py-3 sm:py-5">
            <div className="mx-auto w-full max-w-[1400px] px-3 sm:px-6 lg:px-8">

                <div className="relative banner-slider">

                    <Suspense
                        fallback={
                            <div className="h-[125px] w-full sm:h-[190px] md:h-[220px] lg:h-[250px]" />
                        }
                    >
                        <Swiper
                            modules={[Autoplay, Pagination]}
                            onSwiper={(swiper) => {
                                swiperRef.current = swiper;
                            }}
                            loop={true}
                            speed={750}
                            spaceBetween={10}
                            slidesPerView={1.08}
                            centeredSlides={false}
                            autoplay={{
                                delay: 3500,
                                disableOnInteraction: false,
                                pauseOnMouseEnter: true,
                            }}
                            pagination={{
                                clickable: true,
                                el: ".banner-pagination",
                            }}
                            breakpoints={{
                                480: {
                                    slidesPerView: 1.5,
                                    spaceBetween: 12,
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
                            className="banner-swiper"
                        >
                            {banners.map((banner) => (
                                <SwiperSlide key={banner.id}>
                                    <Link
                                        href={banner.link}
                                        className="banner-card group block overflow-hidden rounded-lg border border-[#E9DFD2] bg-white sm:rounded-xl"
                                    >
                                        <img
                                            src={banner.image}
                                            alt="Gift card promotional banner"
                                            className="h-[125px] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] min-[380px]:h-[140px] sm:h-[190px] md:h-[220px] lg:h-[250px]"
                                        />
                                    </Link>
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    </Suspense>

                    <button
                        type="button"
                        onClick={() => swiperRef.current?.slidePrev()}
                        aria-label="Previous banner"
                        className="absolute left-1 top-1/2 z-20 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#51232D] shadow-md transition-all hover:scale-110 hover:bg-[#51232D] hover:text-white sm:-left-3 sm:h-9 sm:w-9"
                    >
                        <ChevronLeft size={19} />
                    </button>

                    <button
                        type="button"
                        onClick={() => swiperRef.current?.slideNext()}
                        aria-label="Next banner"
                        className="absolute right-1 top-1/2 z-20 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#51232D] shadow-md transition-all hover:scale-110 hover:bg-[#51232D] hover:text-white sm:-right-3 sm:h-9 sm:w-9"
                    >
                        <ChevronRight size={19} />
                    </button>

                </div>

                <div className="banner-pagination mt-2.5 flex items-center justify-center gap-2 sm:mt-3" />

            </div>
        </section>
    );
}
