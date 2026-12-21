
"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    Gift,
    Sparkles,
    ShoppingBag,
    Zap,
    ShieldCheck,
    Star,
} from "lucide-react";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = API_BASE.endsWith("/api")
    ? API_BASE
    : `${API_BASE}/api`;

const API_ORIGIN = API_URL.replace(/\/api$/, "");

const SITE_SETTINGS_ENDPOINT = `${API_URL}/site-settings`;
const WEBSITE_COLORS_ENDPOINT = `${API_URL}/website-colors`;

const defaultSettings = {
    siteName: "Tranzift",
    tagline: "The Art of Thoughtful Gifting",
    logo: "",
    heroTitle: "Make Every Moment",
    heroSubtitle: "Unforgettable.",
    heroDescription:
        "Discover thoughtful gift cards for every occasion. Make celebrations more meaningful with a gift that brings happiness to someone special.",
    heroButtonText: "Explore Gift Cards",
    heroButtonLink: "/gift-cards",
    primaryColor: "#51232D",
    secondaryColor: "#B89559",
    accentColor: "#DCC18F",
    backgroundColor: "#F8F5EF",
};

const getImageUrl = (path) => {
    if (!path) return "";

    let imagePath = path;

    if (typeof imagePath === "object") {
        imagePath =
            imagePath.url ||
            imagePath.path ||
            imagePath.secure_url ||
            imagePath.filename ||
            imagePath.file ||
            "";
    }

    if (typeof imagePath !== "string") return "";

    imagePath = imagePath.trim();

    if (!imagePath) return "";

    if (/^https?:\/\//i.test(imagePath)) {
        return imagePath;
    }

    return `${API_ORIGIN}${imagePath.startsWith("/") ? imagePath : `/${imagePath}`}`;
};

const safeLink = (value, fallback) => {
    const link = String(value || "").trim();

    if (!link || /^(javascript:|data:)/i.test(link)) {
        return fallback;
    }

    return link;
};

const extractSettings = (result) =>
    result?.data?.settings ||
    result?.data?.siteSettings ||
    result?.data?.websiteColors ||
    result?.settings ||
    result?.siteSettings ||
    result?.websiteColors ||
    result?.data ||
    result ||
    {};

export default function Banner() {
    const [settings, setSettings] = useState(defaultSettings);
    const [loading, setLoading] = useState(true);
    const [logoError, setLogoError] = useState(false);

    const fetchSettings = useCallback(async (signal) => {
        try {
            const [siteResponse, colorResponse] = await Promise.all([
                fetch(SITE_SETTINGS_ENDPOINT, {
                    method: "GET",
                    headers: {
                        Accept: "application/json",
                    },
                    credentials: "include",
                    cache: "no-store",
                    signal,
                }),
                fetch(WEBSITE_COLORS_ENDPOINT, {
                    method: "GET",
                    headers: {
                        Accept: "application/json",
                    },
                    credentials: "include",
                    cache: "no-store",
                    signal,
                }).catch(() => null),
            ]);

            const siteResult = await siteResponse.json();

            let colorResult = {};

            if (colorResponse?.ok) {
                colorResult = await colorResponse.json();
            }

            if (
                !siteResponse.ok ||
                siteResult?.success === false
            ) {
                throw new Error(
                    siteResult?.message ||
                    "Unable to load website settings."
                );
            }

            if (signal?.aborted) return;

            const siteData = extractSettings(siteResult);
            const colorData = extractSettings(colorResult);

            const data = {
                ...colorData,
                ...siteData,
                ...colorData,
                logo: siteData.logo || siteData.siteLogo || "",
                siteName: siteData.siteName || colorData.siteName,
                tagline: siteData.tagline || colorData.tagline,
            };

            setSettings({
                ...defaultSettings,
                siteName: data.siteName || defaultSettings.siteName,
                tagline: data.tagline || defaultSettings.tagline,
                logo: getImageUrl(data.logo),
                heroTitle: data.heroTitle || defaultSettings.heroTitle,
                heroSubtitle:
                    data.heroSubtitle || defaultSettings.heroSubtitle,
                heroDescription:
                    data.heroDescription || defaultSettings.heroDescription,
                heroButtonText:
                    data.heroButtonText || defaultSettings.heroButtonText,
                heroButtonLink: safeLink(
                    data.heroButtonLink,
                    defaultSettings.heroButtonLink
                ),
                primaryColor:
                    data.primaryColor || defaultSettings.primaryColor,
                secondaryColor:
                    data.secondaryColor || defaultSettings.secondaryColor,
                accentColor:
                    data.accentColor || defaultSettings.accentColor,
                backgroundColor:
                    data.backgroundColor || defaultSettings.backgroundColor,
            });

            setLogoError(false);
        } catch (error) {
            if (error.name !== "AbortError") {
                console.error("Banner Settings Error:", error);
            }
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        fetchSettings(controller.signal);

        const handleSettingsUpdate = () => {
            fetchSettings();
        };

        window.addEventListener(
            "websiteColorsUpdated",
            handleSettingsUpdate
        );

        window.addEventListener(
            "siteSettingsUpdated",
            handleSettingsUpdate
        );

        return () => {
            controller.abort();

            window.removeEventListener(
                "websiteColorsUpdated",
                handleSettingsUpdate
            );

            window.removeEventListener(
                "siteSettingsUpdated",
                handleSettingsUpdate
            );
        };
    }, [fetchSettings]);

    const theme = {
        primary: settings.primaryColor,
        secondary: settings.secondaryColor,
        accent: settings.accentColor,
        background: settings.backgroundColor,
    };

    const hasLogo = Boolean(settings.logo) && !logoError;

    return (
        <section
            className="relative isolate overflow-hidden"
            style={{
                backgroundColor: theme.primary,
                "--banner-primary": theme.primary,
                "--banner-secondary": theme.secondary,
                "--banner-accent": theme.accent,
            }}
        >
            <div
                className="pointer-events-none absolute -left-40 -top-40 h-[420px] w-[420px] rounded-full opacity-20 blur-[110px]"
                style={{ backgroundColor: theme.secondary }}
            />

            <div
                className="pointer-events-none absolute -bottom-48 right-0 h-[480px] w-[480px] rounded-full opacity-20 blur-[120px]"
                style={{ backgroundColor: theme.accent }}
            />

            <div className="pointer-events-none absolute inset-0 opacity-[0.035]">
                <div
                    className="h-full w-full"
                    style={{
                        backgroundImage:
                            "radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1px)",
                        backgroundSize: "26px 26px",
                    }}
                />
            </div>

            <div className="relative mx-auto grid min-h-[430px] max-w-7xl items-center gap-8 px-5 py-10 sm:px-8 sm:py-12 lg:grid-cols-2 lg:gap-12 lg:px-10 lg:py-14">
                <div className="relative z-10 max-w-xl">
                    <div
                        className="mb-5 inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] backdrop-blur-md"
                        style={{
                            borderColor: `${theme.accent}55`,
                            backgroundColor: "rgba(255,255,255,0.07)",
                            color: theme.accent,
                        }}
                    >
                        <Sparkles size={13} />
                        <span>{settings.tagline}</span>
                    </div>

                    <h1 className="font-serif text-[36px] font-semibold leading-[1.12] tracking-tight text-white sm:text-[45px] lg:text-[54px]">
                        {settings.heroTitle}

                        {settings.heroSubtitle && (
                            <span
                                className="mt-1 block"
                                style={{ color: theme.accent }}
                            >
                                {settings.heroSubtitle}
                            </span>
                        )}
                    </h1>

                    <p className="mt-5 max-w-[440px] text-[12px] leading-7 text-white/75 sm:text-[13px]">
                        {settings.heroDescription}
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                        <Link
                            href={settings.heroButtonLink}
                            className="group inline-flex items-center gap-3 rounded-lg px-5 py-3.5 text-[11px] font-bold transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                            style={{
                                backgroundColor: theme.accent,
                                color: theme.primary,
                            }}
                        >
                            {settings.heroButtonText}

                            <ArrowRight
                                size={15}
                                className="transition-transform duration-300 group-hover:translate-x-1"
                            />
                        </Link>

                        <Link
                            href="/categories"
                            className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-5 py-3.5 text-[11px] font-semibold text-white transition-all duration-300 hover:border-white/60 hover:bg-white/10"
                        >
                            <ShoppingBag size={14} />
                            Shop Now
                        </Link>
                    </div>

                    <div className="mt-9 grid max-w-[440px] grid-cols-2 gap-4 border-t border-white/15 pt-5 sm:gap-7">
                        <div className="flex items-center gap-2.5">
                            <div
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                                style={{
                                    backgroundColor: `${theme.accent}20`,
                                    color: theme.accent,
                                }}
                            >
                                <Zap size={17} />
                            </div>

                            <div>
                                <p className="text-[10px] font-bold text-white">
                                    Instant Delivery
                                </p>
                                <p className="mt-0.5 text-[9px] text-white/55">
                                    Quick & Easy
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                            <div
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                                style={{
                                    backgroundColor: `${theme.accent}20`,
                                    color: theme.accent,
                                }}
                            >
                                <ShieldCheck size={17} />
                            </div>

                            <div>
                                <p className="text-[10px] font-bold text-white">
                                    Secure Shopping
                                </p>
                                <p className="mt-0.5 text-[9px] text-white/55">
                                    Trusted Experience
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="relative mx-auto flex h-[340px] w-full max-w-[460px] items-center justify-center sm:h-[400px]">
                    <div
                        className="absolute h-[270px] w-[270px] rounded-full opacity-20 blur-[85px] sm:h-[350px] sm:w-[350px]"
                        style={{ backgroundColor: theme.accent }}
                    />

                    <div
                        className="absolute h-[280px] w-[280px] rounded-full border sm:h-[355px] sm:w-[355px]"
                        style={{ borderColor: `${theme.accent}35` }}
                    />

                    <div
                        className="absolute h-[230px] w-[230px] rounded-full border sm:h-[290px] sm:w-[290px]"
                        style={{ borderColor: `${theme.accent}25` }}
                    />

                    <div
                        className="absolute z-[1] h-[185px] w-[255px] translate-x-7 translate-y-3 rotate-[13deg] rounded-2xl border shadow-xl sm:h-[215px] sm:w-[310px]"
                        style={{
                            background: `linear-gradient(135deg, ${theme.secondary}, ${theme.primary})`,
                            borderColor: `${theme.accent}55`,
                        }}
                    />

                    <div
                        className="absolute z-[2] h-[185px] w-[255px] -translate-x-5 translate-y-1 rotate-[-12deg] rounded-2xl border shadow-xl sm:h-[215px] sm:w-[310px]"
                        style={{
                            background: `linear-gradient(135deg, ${theme.background}, ${theme.accent}, ${theme.secondary})`,
                            borderColor: `${theme.accent}90`,
                        }}
                    />

                    <div
                        className="group relative z-[5] w-[270px] overflow-hidden rounded-2xl border p-5 shadow-[0_25px_65px_rgba(0,0,0,0.3)] transition-all duration-700 hover:-translate-y-2 hover:rotate-0 sm:w-[315px] sm:p-6"
                        style={{
                            background: `linear-gradient(145deg, ${theme.background}, ${theme.accent}, ${theme.secondary})`,
                            borderColor: `${theme.background}90`,
                        }}
                    >
                        <div className="pointer-events-none absolute -left-1/2 top-0 h-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent transition-all duration-1000 group-hover:left-[130%]" />

                        <div
                            className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full border"
                            style={{ borderColor: `${theme.primary}20` }}
                        />

                        <div
                            className="pointer-events-none absolute -right-6 -top-10 h-32 w-32 rounded-full border"
                            style={{ borderColor: `${theme.primary}20` }}
                        />

                        <div className="relative flex items-center justify-between gap-3">
                            <div className="flex h-10 min-w-0 max-w-[225px] shrink-0 items-center justify-start overflow-hidden">
                                {hasLogo ? (
                                    <img
                                        src={settings.logo}
                                        alt={settings.siteName || "Website Logo"}
                                        className="h-full w-full object-contain"
                                        onError={() => setLogoError(true)}
                                    />
                                ) : (
                                    <span
                                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                                        style={{
                                            backgroundColor: theme.primary,
                                            color: "#FFFFFF",
                                        }}
                                    >
                                        <Gift size={22} strokeWidth={1.6} />
                                    </span>
                                )}
                            </div>

                            <div
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border"
                                style={{
                                    borderColor: `${theme.primary}30`,
                                    backgroundColor: `${theme.background}55`,
                                }}
                            >
                                <Gift
                                    size={18}
                                    style={{ color: theme.primary }}
                                />
                            </div>
                        </div>

                        <div className="relative mt-9">
                            <p
                                className="text-[9px] font-bold uppercase tracking-[0.27em]"
                                style={{ color: `${theme.primary}99` }}
                            >
                                A little happiness inside
                            </p>

                            <h2
                                className="mt-2 font-serif text-[38px] font-bold leading-none tracking-tight sm:text-[43px]"
                                style={{ color: theme.primary }}
                            >
                                Gift Card
                                <span style={{ color: theme.secondary }}>
                                    .
                                </span>
                            </h2>

                            <p
                                className="mt-3 max-w-[220px] text-[10px] leading-5"
                                style={{ color: `${theme.primary}CC` }}
                            >
                                A beautiful way to make every special moment
                                unforgettable.
                            </p>
                        </div>

                        <div
                            className="relative mt-7 flex items-end justify-between gap-2 border-t pt-4"
                            style={{ borderColor: `${theme.primary}30` }}
                        >
                            <div>
                                <p
                                    className="text-[8px] font-bold uppercase tracking-[0.2em]"
                                    style={{ color: `${theme.primary}99` }}
                                >
                                    With Love
                                </p>

                                <p
                                    className="mt-1 font-serif text-lg font-bold"
                                    style={{ color: theme.primary }}
                                >
                                    Just for You
                                </p>
                            </div>

                            <div
                                className="flex items-center gap-1.5 rounded-full border px-2.5 py-1.5"
                                style={{
                                    borderColor: `${theme.primary}30`,
                                    backgroundColor: `${theme.background}35`,
                                    color: theme.primary,
                                }}
                            >
                                <Star size={10} />

                                <span className="text-[8px] font-bold uppercase tracking-wider">
                                    Special Edition
                                </span>
                            </div>
                        </div>
                    </div>

                    <div
                        className="absolute right-0 top-3 z-20 flex h-[72px] w-[72px] rotate-12 flex-col items-center justify-center rounded-2xl border text-center shadow-xl backdrop-blur-xl transition-transform duration-500 hover:rotate-0 sm:right-2"
                        style={{
                            backgroundColor: `${theme.background}18`,
                            borderColor: `${theme.background}35`,
                            color: theme.accent,
                        }}
                    >
                        <Sparkles size={19} />

                        <span className="mt-1 text-[8px] font-semibold uppercase tracking-wider">
                            Made with
                        </span>

                        <span className="text-[11px] font-bold">
                            Love
                        </span>
                    </div>

                    <div className="absolute bottom-1 left-0 z-20 flex items-center gap-2.5 rounded-xl border border-white/20 bg-white/10 p-2.5 shadow-xl backdrop-blur-xl sm:bottom-4 sm:left-1">
                        <div
                            className="flex h-9 w-9 items-center justify-center rounded-lg"
                            style={{
                                backgroundColor: theme.accent,
                                color: theme.primary,
                            }}
                        >
                            <Zap size={17} />
                        </div>

                        <div>
                            <p className="text-[10px] font-bold text-white">
                                The Perfect Surprise
                            </p>

                            <p className="mt-0.5 text-[9px] text-white/65">
                                Send happiness instantly
                            </p>
                        </div>
                    </div>

                    <Sparkles
                        className="absolute left-5 top-7"
                        size={18}
                        style={{ color: theme.accent }}
                    />

                    <Sparkles
                        className="absolute bottom-12 right-5"
                        size={15}
                        style={{ color: theme.accent }}
                    />

                    <div
                        className="absolute right-14 top-28 h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: theme.accent }}
                    />

                    <div
                        className="absolute bottom-20 left-12 h-1 w-1 rounded-full"
                        style={{ backgroundColor: theme.background }}
                    />
                </div>
            </div>

            <div
                className="relative h-[3px] w-full"
                style={{
                    background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary}, ${theme.accent}, ${theme.secondary}, ${theme.primary})`,
                }}
            />
        </section>
    );
}
