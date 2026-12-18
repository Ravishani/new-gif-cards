
"use client";

import Link from "next/link";
import {
    ArrowRight,
    ArrowUpRight,
    Gift,
    Sparkles,
    Heart,
} from "lucide-react";

const galleryItems = [
    {
        title: "The Perfect Gift",
        subtitle: "For every special moment",
        description: "A thoughtful gift card can make someone's ordinary day unforgettable.",
        image: "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=1200&q=85",
        link: "/gift-cards",
        label: "Discover Gifts",
        tag: "MOST LOVED",
        className: "col-span-2 row-span-2 min-h-[340px] sm:col-span-1 sm:row-span-2 sm:min-h-[500px]",
        featured: true,
    },
    {
        title: "Fashion & Style",
        subtitle: "A little style goes a long way",
        description: "Let them choose something that feels uniquely them.",
        image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900&q=85",
        link: "/categories/fashion",
        label: "Explore Fashion",
        tag: "STYLE EDIT",
        className: "col-span-1 min-h-[190px] sm:min-h-0",
    },
    {
        title: "Celebrate Love",
        subtitle: "Make moments memorable",
        description: "Beautiful surprises for the people who mean the most.",
        image: "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=900&q=85",
        link: "/gift-cards",
        label: "Find a Gift",
        tag: "SPECIAL MOMENTS",
        className: "col-span-1 min-h-[190px] sm:min-h-0",
        offer: "GIFT WITH LOVE",
    },
    {
        title: "Beauty & Self Care",
        subtitle: "Because they deserve it",
        description: "Give the gift of relaxation, beauty and a little indulgence.",
        image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900&q=85",
        link: "/categories/beauty",
        label: "Explore Beauty",
        tag: "FEEL GOOD",
        className: "col-span-1 min-h-[190px] sm:min-h-0",
    },
    {
        title: "Little Luxuries",
        subtitle: "Something special for home",
        description: "Thoughtful picks to bring warmth and happiness into every space.",
        image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900&q=85",
        link: "/categories/home-living",
        label: "Discover More",
        tag: "HOME & LIVING",
        className: "col-span-1 min-h-[190px] sm:min-h-0",
    },
];

export default function GiftGallery() {
    return (
        <section className="relative overflow-hidden bg-[#F8F5EF] px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">

            <div className="mx-auto max-w-7xl">

                <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">

                    <div className="max-w-2xl">

                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#B89559]/30 bg-white/70 px-3.5 py-2">
                            <Sparkles size={13} className="text-[#B89559]" />
                            <span className="text-[9px] font-bold uppercase tracking-[2.5px] text-[#8D6B38]">
                                The Tranzift Collection
                            </span>
                        </div>

                        <h2 className="font-serif text-3xl font-semibold leading-tight tracking-tight text-[#51232D] sm:text-3xl lg:text-[40px]">
                            Give More Than Gifts.
                            <span className="mt-1 block italic text-[#B89559]">
                                Give Happiness.
                            </span>
                        </h2>

                        <p className="mt-4 max-w-lg text-xs leading-6 text-[#756B65] sm:text-sm">
                            Thoughtfully chosen gift cards for every personality,
                            every celebration and every little reason to smile.
                        </p>

                    </div>

                    <Link
                        href="/gift-cards"
                        className="group inline-flex w-fit shrink-0 items-center gap-3 rounded-full border border-[#51232D]/15 bg-white px-5 py-3 text-xs font-semibold text-[#51232D] shadow-sm transition-all duration-300 hover:border-[#51232D] hover:bg-[#51232D] hover:text-white"
                    >
                        Explore All Gifts
                        <ArrowRight
                            size={15}
                            className="transition-transform duration-300 group-hover:translate-x-1"
                        />
                    </Link>

                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:grid-rows-2 sm:gap-4 lg:gap-5">

                    {galleryItems.map((item, index) => (
                        <Link
                            href={item.link}
                            key={item.title}
                            className={`group relative isolate block overflow-hidden rounded-2xl bg-[#E9DFD2] shadow-[0_5px_20px_rgba(81,35,45,0.06)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(81,35,45,0.15)] ${item.className}`}
                        >

                            <img
                                src={item.image}
                                alt={item.title}
                                loading={index === 0 ? "eager" : "lazy"}
                                className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
                            />

                            <div className="absolute inset-0 bg-gradient-to-t from-[#211314]/90 via-[#211314]/20 to-black/5 transition-all duration-500 group-hover:from-[#51232D]/95 group-hover:via-[#51232D]/30" />

                            <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 p-3 sm:p-4">

                                <span className="rounded-full border border-white/30 bg-black/20 px-2.5 py-1.5 text-[8px] font-bold tracking-[1.3px] text-white backdrop-blur-md sm:px-3 sm:text-[9px]">
                                    {item.tag}
                                </span>

                                {item.offer && (
                                    <span className="rounded-full bg-[#B89559] px-2.5 py-1.5 text-[8px] font-bold tracking-wider text-white shadow-lg sm:px-3 sm:text-[9px]">
                                        {item.offer}
                                    </span>
                                )}

                            </div>

                            {item.featured && (
                                <div className="absolute right-5 top-16 hidden h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-white/15 text-white backdrop-blur-md sm:flex">
                                    <Gift size={21} strokeWidth={1.3} />
                                </div>
                            )}

                            <div className="absolute inset-x-0 bottom-0 z-10 p-3 sm:p-5 lg:p-6">

                                <span className="mb-1.5 block font-serif text-[11px] italic tracking-wide text-[#DCC18F] sm:text-sm">
                                    {item.subtitle}
                                </span>

                                <h3 className={`font-serif font-semibold leading-tight text-white transition-colors duration-300 group-hover:text-[#DCC18F] ${
                                    item.featured
                                        ? "text-2xl sm:text-3xl lg:text-[38px]"
                                        : "text-base sm:text-xl lg:text-2xl"
                                }`}>
                                    {item.title}
                                </h3>

                                <p className={`mt-2 text-[10px] leading-4 text-white/80 sm:text-xs sm:leading-5 ${
                                    item.featured
                                        ? "max-w-sm sm:text-sm"
                                        : "line-clamp-2"
                                }`}>
                                    {item.description}
                                </p>

                                <div className="mt-3 flex items-center gap-2 text-[10px] font-bold text-[#DCC18F] sm:mt-5 sm:text-xs">

                                    <span className="border-b border-[#DCC18F]/50 pb-1 transition-colors group-hover:border-[#DCC18F]">
                                        {item.label}
                                    </span>

                                    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#DCC18F]/50 transition-all duration-300 group-hover:border-[#DCC18F] group-hover:bg-[#DCC18F] group-hover:text-[#51232D]">
                                        <ArrowUpRight size={14} />
                                    </span>

                                </div>

                            </div>

                        </Link>
                    ))}

                </div>

                <div className="mt-8 flex flex-col items-center justify-center gap-3 border-t border-[#B89559]/20 pt-7 text-center sm:mt-10 sm:flex-row sm:gap-5">

                    <div className="flex items-center gap-2 text-[#51232D]">
                        <Heart size={16} className="text-[#B89559]" />
                        <span className="font-serif text-sm font-semibold italic">
                            Made to make someone smile.
                        </span>
                    </div>

                    <span className="hidden h-4 w-px bg-[#B89559]/40 sm:block" />

                    <p className="text-[10px] tracking-wide text-[#82766E] sm:text-xs">
                        Thoughtful gifting begins with Tranzift.
                    </p>

                </div>

            </div>
        </section>
    );
}
