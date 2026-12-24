"use client";

import Link from "next/link";
import {
    ArrowRight,
    Heart,
    Gift,
    Sparkles,
} from "lucide-react";

export default function AboutPage() {
    return (
        <main className="overflow-hidden bg-[var(--website-background,#F8F5EF)] text-[var(--website-text,#25201D)]">
            <section className="relative px-4 py-12 sm:px-6 lg:py-16">
                <div className="pointer-events-none absolute left-0 top-0 h-56 w-56 rounded-full bg-[var(--website-accent,#DCC18F)]/10 blur-3xl" />

                <div className="relative mx-auto max-w-3xl text-center">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--website-secondary,#B89559)]/30 bg-white/70 px-3.5 py-1.5">
                        <Heart
                            size={12}
                            className="text-[var(--website-secondary,#B89559)]"
                        />
                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--website-secondary,#B89559)]">
                            About Us
                        </span>
                    </div>

                    <h1 className="font-serif text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">
                        Gifts That Speak
                        <span className="block italic text-[var(--website-secondary,#B89559)]">
                            From The Heart
                        </span>
                    </h1>

                    <p className="mx-auto mt-4 max-w-xl text-[13px] leading-7 text-[var(--website-text,#25201D)]/65 sm:text-sm">
                        We believe every gift carries a beautiful emotion.
                        Our goal is to make gifting simple, meaningful and
                        memorable by bringing thoughtful gifts closer to you.
                    </p>

                    <div className="mt-6 flex items-center justify-center gap-3">
                        <span className="h-px w-10 bg-[var(--website-secondary,#B89559)]/50" />
                        <Gift
                            size={17}
                            strokeWidth={1.5}
                            className="text-[var(--website-secondary,#B89559)]"
                        />
                        <span className="h-px w-10 bg-[var(--website-secondary,#B89559)]/50" />
                    </div>
                </div>
            </section>

            <section className="mx-auto grid max-w-6xl items-center gap-9 px-4 pb-14 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:pb-16">
                <div className="relative mx-auto w-full max-w-lg">
                    <div className="absolute -left-3 -top-3 h-20 w-20 rounded-tl-2xl border-l-2 border-t-2 border-[var(--website-secondary,#B89559)]" />

                    <div className="relative overflow-hidden rounded-xl border border-[var(--website-border,#E8DCC9)] bg-white p-1.5 shadow-lg shadow-black/5">
                        <img
                            src="/images/about-story.jpg"
                            alt="Our gifting story"
                            className="h-[280px] w-full rounded-lg object-cover sm:h-[350px]"
                        />
                    </div>

                    <div className="absolute -bottom-4 right-3 flex items-center gap-2.5 rounded-lg border border-[var(--website-border,#E8DCC9)] bg-white px-3.5 py-2.5 shadow-lg sm:right-6">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--website-primary,#51232D)]/10 text-[var(--website-primary,#51232D)]">
                            <Heart size={17} />
                        </div>
                        <div>
                            <p className="font-serif text-[13px] font-semibold">
                                Made With Love
                            </p>
                            <p className="text-[10px] text-gray-500">
                                For every special moment
                            </p>
                        </div>
                    </div>

                    <div className="absolute -bottom-3 -left-3 -z-10 h-20 w-20 rounded-bl-2xl border-b-2 border-l-2 border-[var(--website-secondary,#B89559)]" />
                </div>

                <div className="pt-3 lg:pt-0">
                    <div className="mb-3 flex items-center gap-2.5">
                        <span className="h-px w-7 bg-[var(--website-secondary,#B89559)]" />
                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--website-secondary,#B89559)]">
                            Our Story
                        </span>
                    </div>

                    <h2 className="max-w-md font-serif text-2xl font-semibold leading-snug sm:text-3xl lg:text-[34px]">
                        Making Every Occasion
                        <span className="text-[var(--website-secondary,#B89559)]">
                            {" "}Special
                        </span>
                    </h2>

                    <p className="mt-4 text-[13px] leading-7 text-[var(--website-text,#25201D)]/70 sm:text-sm">
                        Gifting is more than exchanging presents. It is
                        about expressing love, appreciation and creating
                        memories that last forever.
                    </p>

                    <p className="mt-3 text-[13px] leading-7 text-[var(--website-text,#25201D)]/70 sm:text-sm">
                        We bring together a thoughtfully selected collection
                        of gifts for birthdays, anniversaries, celebrations
                        and everyday moments. Whether you are surprising
                        someone special or simply making someone smile, we
                        make every gift meaningful.
                    </p>

                    <div className="mt-6 grid grid-cols-2 gap-3">
                        <div className="rounded-lg border border-[var(--website-border,#E8DCC9)] bg-white/75 p-3.5 transition hover:border-[var(--website-secondary,#B89559)]/60 hover:shadow-sm">
                            <Heart
                                size={18}
                                className="text-[var(--website-secondary,#B89559)]"
                            />
                            <h3 className="mt-2.5 font-serif text-sm font-semibold">
                                Made With Care
                            </h3>
                            <p className="mt-1 text-[11px] leading-5 text-gray-500">
                                Thoughtful gifting for everyone.
                            </p>
                        </div>

                        <div className="rounded-lg border border-[var(--website-border,#E8DCC9)] bg-white/75 p-3.5 transition hover:border-[var(--website-secondary,#B89559)]/60 hover:shadow-sm">
                            <Sparkles
                                size={18}
                                className="text-[var(--website-secondary,#B89559)]"
                            />
                            <h3 className="mt-2.5 font-serif text-sm font-semibold">
                                Special Moments
                            </h3>
                            <p className="mt-1 text-[11px] leading-5 text-gray-500">
                                Little things, lasting memories.
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/products"
                        className="mt-6 inline-flex items-center gap-2.5 rounded-md bg-[var(--website-primary,#51232D)] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition hover:opacity-90"
                    >
                        Explore Our Collection
                        <ArrowRight size={14} />
                    </Link>
                </div>
            </section>
        </main>
    );
}
