
"use client";

import React from "react";
import Link from "next/link";
import {
    ArrowRight,
    Gift,
    Sparkles,
    ShoppingBag,
    Heart,
    Star,
} from "lucide-react";

export default function Banner() {
    return (
        <section className="relative isolate overflow-hidden bg-[#51232D]">
            {/* Background Effects */}
            <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#B89559]/15 blur-[90px]" />
            <div className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-[#B89559]/15 blur-[100px]" />

            <div className="relative mx-auto grid min-h-[440px] max-w-7xl items-center gap-8 px-5 py-10 sm:px-8 lg:grid-cols-2 lg:gap-12 lg:px-10 lg:py-12">

                {/* Left Content */}
                <div className="relative z-10 max-w-lg">
                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D9B978]/30 bg-white/[0.07] px-3 py-1.5 text-[11px] font-medium tracking-wide text-[#F0D69F] backdrop-blur-sm">
                        <Sparkles size={13} />
                        The Art of Thoughtful Gifting
                    </div>

                    <h1 className="font-serif text-[34px] font-semibold leading-[1.15] tracking-tight text-white sm:text-[42px] lg:text-[48px]">
                        Make Every Moment
                        <span className="block text-[#D9B978]">
                            Unforgettable.
                        </span>
                    </h1>

                    <p className="mt-4 max-w-[410px] text-[13px] leading-6 text-white/70 sm:text-sm">
                        Discover thoughtful gift cards for every occasion.
                        Make celebrations more meaningful with a gift
                        that brings happiness to someone special.
                    </p>

                    {/* Action Buttons */}
                    <div className="mt-7 flex flex-wrap items-center gap-3">
                        <Link
                            href="/gift-cards"
                            className="group inline-flex items-center gap-2 rounded-md bg-[#D9B978] px-5 py-3 text-xs font-semibold text-[#51232D] shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#F0D69F]"
                        >
                            Explore Gift Cards
                            <ArrowRight
                                size={15}
                                className="transition-transform group-hover:translate-x-1"
                            />
                        </Link>

                        <Link
                            href="/categories"
                            className="inline-flex items-center gap-2 rounded-md border border-white/25 px-5 py-3 text-xs font-medium text-white transition-all duration-300 hover:border-[#D9B978] hover:bg-white/10"
                        >
                            <ShoppingBag size={14} />
                            Shop Now
                        </Link>
                    </div>

                    {/* Features */}
                    <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-5">
                        <div className="flex items-center gap-2 text-[11px] font-medium text-white/75">
                            <Gift size={15} className="text-[#D9B978]" />
                            Instant Delivery
                        </div>

                        <div className="flex items-center gap-2 text-[11px] font-medium text-white/75">
                            <Heart size={15} className="text-[#D9B978]" />
                            Perfect for Every Occasion
                        </div>
                    </div>
                </div>

                {/* Right Premium Gift Card Visual */}
                <div className="relative mx-auto flex h-[350px] w-full max-w-[460px] items-center justify-center sm:h-[390px]">

                    {/* Ambient Glow */}
                    <div className="absolute h-[270px] w-[270px] rounded-full bg-[#D9B978]/10 blur-[75px] sm:h-[340px] sm:w-[340px]" />

                    {/* Decorative Rings */}
                    <div className="absolute h-[280px] w-[280px] rounded-full border border-[#D9B978]/15 sm:h-[340px] sm:w-[340px]" />

                    <div className="absolute h-[230px] w-[230px] rounded-full border border-[#D9B978]/10 sm:h-[285px] sm:w-[285px]" />

                    {/* Back Card */}
                    <div className="absolute z-[1] h-[190px] w-[270px] translate-x-7 translate-y-3 rotate-[13deg] rounded-2xl border border-[#F0D69F]/20 bg-gradient-to-br from-[#A77A43] to-[#51232D] shadow-xl sm:h-[215px] sm:w-[310px]" />

                    {/* Middle Card */}
                    <div className="absolute z-[2] h-[190px] w-[270px] -translate-x-5 translate-y-1 rotate-[-12deg] rounded-2xl border border-[#F0D69F]/30 bg-gradient-to-br from-[#D9B978] via-[#B89559] to-[#79502F] shadow-xl sm:h-[215px] sm:w-[310px]" />

                    {/* Main Gift Card */}
                    <div className="group relative z-[5] w-[275px] overflow-hidden rounded-2xl border border-[#F6E3B8]/70 bg-gradient-to-br from-[#F1D9A7] via-[#D9B978] to-[#A77A43] p-5 shadow-[0_25px_60px_rgba(0,0,0,0.35)] transition-all duration-700 hover:-translate-y-2 hover:rotate-0 sm:w-[315px] sm:p-6">

                        {/* Shine Animation */}
                        <div className="pointer-events-none absolute -left-1/2 top-0 h-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-all duration-1000 group-hover:left-[130%]" />

                        {/* Card Pattern */}
                        <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full border border-[#51232D]/10" />

                        <div className="pointer-events-none absolute -right-6 -top-10 h-32 w-32 rounded-full border border-[#51232D]/10" />

                        {/* Card Header */}
                        <div className="relative flex items-center justify-between">
                            <div>
                                <p className="text-[10px] font-bold tracking-[0.3em] text-[#51232D]">
                                    TRANZIFT
                                </p>

                                <p className="mt-1 text-[8px] font-medium uppercase tracking-[0.18em] text-[#51232D]/60">
                                    Thoughtful Gifting
                                </p>
                            </div>

                            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#51232D]/20 bg-white/20">
                                <Gift size={19} className="text-[#51232D]" />
                            </div>
                        </div>

                        {/* Card Content */}
                        <div className="relative mt-9">
                            <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#51232D]/65">
                                A little happiness inside
                            </p>

                            <h2 className="mt-2 font-serif text-[37px] font-semibold leading-none tracking-tight text-[#51232D] sm:text-[42px]">
                                Gift Card<span className="text-[#81572F]">.</span>
                            </h2>

                            <p className="mt-3 max-w-[210px] text-[10px] leading-5 text-[#51232D]/75">
                                A beautiful way to make every special moment unforgettable.
                            </p>
                        </div>

                        {/* Card Footer */}
                        <div className="relative mt-7 flex items-end justify-between border-t border-[#51232D]/20 pt-4">
                            <div>
                                <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-[#51232D]/60">
                                    With Love
                                </p>

                                <p className="mt-1 font-serif text-lg font-bold text-[#51232D]">
                                    Just for You
                                </p>
                            </div>

                            <div className="flex items-center gap-1 rounded-full border border-[#51232D]/20 bg-white/15 px-2.5 py-1.5">
                                <Sparkles size={11} className="text-[#51232D]" />

                                <span className="text-[8px] font-bold uppercase tracking-wider text-[#51232D]">
                                    Special Edition
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Floating Gift Badge */}
                    <div className="absolute right-1 top-4 z-20 flex h-[70px] w-[70px] rotate-12 flex-col items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-[#F0D69F] shadow-xl backdrop-blur-xl transition-transform duration-500 hover:rotate-0 sm:right-3">
                        <Sparkles size={19} />

                        <span className="mt-1 text-[8px] font-semibold uppercase tracking-wider">
                            Made with
                        </span>

                        <span className="text-[11px] font-bold">
                            Love
                        </span>
                    </div>

                    {/* Floating Delivery Card */}
                    <div className="absolute bottom-3 left-0 z-20 flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/10 p-2.5 shadow-xl backdrop-blur-xl sm:bottom-5 sm:left-1">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D9B978] text-[#51232D]">
                            <Gift size={18} />
                        </div>

                        <div>
                            <p className="text-[10px] font-semibold text-white">
                                The Perfect Surprise
                            </p>

                            <p className="mt-0.5 text-[9px] text-white/60">
                                Send happiness instantly
                            </p>
                        </div>
                    </div>

                    {/* Decorative Sparkles */}
                    <Sparkles
                        className="absolute left-5 top-8 text-[#D9B978]"
                        size={18}
                    />

                    <Sparkles
                        className="absolute bottom-12 right-5 text-[#D9B978]"
                        size={15}
                    />

                    <div className="absolute right-14 top-28 h-1.5 w-1.5 rounded-full bg-[#D9B978]" />

                    <div className="absolute bottom-20 left-12 h-1 w-1 rounded-full bg-[#F0D69F]" />
                </div>
            </div>
        </section>
    );
}
