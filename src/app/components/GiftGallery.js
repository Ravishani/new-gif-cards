
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    ArrowUpRight,
    Gift,
    Sparkles,
    Heart,
} from "lucide-react";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "").replace(/\/api$/i, "");

const getImageUrl = (image) => {
    if (!image) return "";

    if (
        image.startsWith("http://") ||
        image.startsWith("https://") ||
        image.startsWith("data:image/")
    ) {
        return image;
    }

    return `${API_BASE}${image.startsWith("/") ? "" : "/"}${image}`;
};

export default function GiftGallery() {
    const [galleryItems, setGalleryItems] = useState([]);

    useEffect(() => {
        const fetchGallery = async () => {
            try {
                const response = await fetch(
                    `${API_BASE}/api/gift-gallery`,
                    { cache: "no-store" }
                );

                const result = await response.json();

                if (response.ok && result.success) {
                    setGalleryItems(result.items || []);
                }
            } catch (error) {
                console.error("Gift Gallery Error:", error);
            }
        };

        fetchGallery();
    }, []);

    if (!galleryItems.length) return null;

    return (
        <section className="relative overflow-hidden bg-[var(--website-background,#F8F5EF)] px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">

            <div className="mx-auto max-w-7xl">

                <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">

                    <div className="max-w-2xl">

                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_30%,transparent)] bg-[var(--website-surface,#FFFFFF)]/70 px-3.5 py-2">
                            <Sparkles
                                size={13}
                                className="text-[var(--website-secondary,#B89559)]"
                            />
                            <span className="text-[9px] font-bold uppercase tracking-[2.5px] text-[var(--website-secondary,#B89559)]">
                                The Tranzift Collection
                            </span>
                        </div>

                        <h2 className="font-serif text-3xl font-semibold leading-tight tracking-tight text-[var(--website-primary,#51232D)] sm:text-3xl lg:text-[40px]">
                            Give More Than Gifts.
                            <span className="mt-1 block italic text-[var(--website-secondary,#B89559)]">
                                Give Happiness.
                            </span>
                        </h2>

                        <p className="mt-4 max-w-lg text-xs leading-6 text-[color-mix(in_srgb,var(--website-text,#35151D)_65%,transparent)] sm:text-sm">
                            Thoughtfully chosen gift cards for every personality,
                            every celebration and every little reason to smile.
                        </p>

                    </div>

                    <Link
                        href="/gift-cards"
                        className="group inline-flex w-fit shrink-0 items-center gap-3 rounded-full border border-[color-mix(in_srgb,var(--website-primary,#51232D)_20%,transparent)] bg-[var(--website-surface,#FFFFFF)] px-5 py-3 text-xs font-semibold text-[var(--website-primary,#51232D)] shadow-sm transition-all duration-300 hover:border-[var(--website-primary,#51232D)] hover:bg-[var(--website-primary,#51232D)] hover:text-white"
                    >
                        Explore All Gifts
                        <ArrowRight
                            size={15}
                            className="transition-transform duration-300 group-hover:translate-x-1"
                        />
                    </Link>

                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:auto-rows-[270px] sm:gap-4 lg:auto-rows-[285px] lg:gap-5">

                    {galleryItems.map((item, index) => {
                        const featured = index === 0;

                        return (
                            <Link
                                href={item.link || "/gift-cards"}
                                key={item._id || item.title || index}
                                className={`group relative isolate block overflow-hidden rounded-2xl bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_15%,var(--website-background,#F8F5EF))] shadow-[0_5px_20px_color-mix(in_srgb,var(--website-primary,#51232D)_8%,transparent)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_18px_40px_color-mix(in_srgb,var(--website-primary,#51232D)_20%,transparent)] ${
                                    featured
                                        ? "col-span-2 row-span-2 min-h-[380px] sm:col-span-1 sm:row-span-2 sm:min-h-[560px]"
                                        : "col-span-1 min-h-[190px] sm:min-h-0"
                                }`}
                            >

                                <img
                                    src={getImageUrl(item.image)}
                                    alt={item.title || "Gift Gallery"}
                                    loading={index === 0 ? "eager" : "lazy"}
                                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
                                />

                                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/5 transition-all duration-500 group-hover:from-[var(--website-primary,#51232D)]/95 group-hover:via-[var(--website-primary,#51232D)]/35" />

                                <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 p-3 sm:p-4">

                                    {item.tag && (
                                        <span className="rounded-full border border-white/30 bg-black/20 px-2.5 py-1.5 text-[8px] font-bold tracking-[1.3px] text-white backdrop-blur-md sm:px-3 sm:text-[9px]">
                                            {item.tag}
                                        </span>
                                    )}

                                    {item.offer && (
                                        <span className="rounded-full bg-[var(--website-secondary,#B89559)] px-2.5 py-1.5 text-[8px] font-bold tracking-wider text-white shadow-lg sm:px-3 sm:text-[9px]">
                                            {item.offer}
                                        </span>
                                    )}

                                </div>

                                {featured && (
                                    <div className="absolute right-5 top-16 hidden h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-white/15 text-white backdrop-blur-md sm:flex">
                                        <Gift size={21} strokeWidth={1.3} />
                                    </div>
                                )}

                                <div className="absolute inset-x-0 bottom-0 z-10 p-3 sm:p-5 lg:p-6">

                                    {item.subtitle && (
                                        <span className="mb-1.5 block font-serif text-[11px] italic tracking-wide text-[var(--website-accent,#DCC18F)] sm:text-sm">
                                            {item.subtitle}
                                        </span>
                                    )}

                                    <h3
                                        className={`font-serif font-semibold leading-tight text-white transition-colors duration-300 group-hover:text-[var(--website-accent,#DCC18F)] ${
                                            featured
                                                ? "text-2xl sm:text-3xl lg:text-[38px]"
                                                : "text-base sm:text-xl lg:text-2xl"
                                        }`}
                                    >
                                        {item.title}
                                    </h3>

                                    {item.description && (
                                        <p
                                            className={`mt-2 text-[10px] leading-4 text-white/80 sm:text-xs sm:leading-5 ${
                                                featured
                                                    ? "max-w-sm sm:text-sm"
                                                    : "line-clamp-2"
                                            }`}
                                        >
                                            {item.description}
                                        </p>
                                    )}

                                    {item.label && (
                                        <div className="mt-3 flex items-center gap-2 text-[10px] font-bold text-[var(--website-accent,#DCC18F)] sm:mt-5 sm:text-xs">

                                            <span className="border-b border-[color-mix(in_srgb,var(--website-accent,#DCC18F)_50%,transparent)] pb-1 transition-colors group-hover:border-[var(--website-accent,#DCC18F)]">
                                                {item.label}
                                            </span>

                                            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--website-accent,#DCC18F)_50%,transparent)] transition-all duration-300 group-hover:border-[var(--website-accent,#DCC18F)] group-hover:bg-[var(--website-accent,#DCC18F)] group-hover:text-[var(--website-primary,#51232D)]">
                                                <ArrowUpRight size={14} />
                                            </span>

                                        </div>
                                    )}

                                </div>

                            </Link>
                        );
                    })}

                </div>

                <div className="mt-8 flex flex-col items-center justify-center gap-3 border-t border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] pt-7 text-center sm:mt-10 sm:flex-row sm:gap-5">

                    <div className="flex items-center gap-2 text-[var(--website-primary,#51232D)]">
                        <Heart
                            size={16}
                            className="text-[var(--website-secondary,#B89559)]"
                        />
                        <span className="font-serif text-sm font-semibold italic">
                            Made to make someone smile.
                        </span>
                    </div>

                    <span className="hidden h-4 w-px bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_40%,transparent)] sm:block" />

                    <p className="text-[10px] tracking-wide text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)] sm:text-xs">
                        Thoughtful gifting begins with Tranzift.
                    </p>

                </div>

            </div>
        </section>
    );
}
