
"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import {
    IconArrowUp,
    IconBrandFacebook,
    IconBrandInstagram,
    IconBrandLinkedin,
    IconBrandYoutube,
    IconChevronRight,
    IconMail,
    IconSend,
    IconShieldCheck,
    IconGift,
    IconSparkles,
    IconHeadset,
    IconArrowRight,
    IconHeart,
    IconCreditCard,
    IconConfetti,
    IconBuildingStore,
    IconPhone,
    IconMapPin,
} from "@tabler/icons-react";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = API_BASE.endsWith("/api")
    ? API_BASE
    : `${API_BASE}/api`;

const API_ORIGIN = API_URL.replace(/\/api$/, "");

const PRODUCTS_ENDPOINT = `${API_URL}/products`;
const CATEGORIES_ENDPOINT = `${API_URL}/categories`;
const SITE_SETTINGS_ENDPOINT = `${API_URL}/site-settings`;

const getImageUrl = (path) => {
    if (!path || typeof path !== "string") return "";

    const imagePath = path.trim();

    if (!imagePath) return "";

    if (/^https?:\/\//i.test(imagePath)) {
        return imagePath;
    }

    return `${API_ORIGIN}${imagePath.startsWith("/") ? imagePath : `/${imagePath}`}`;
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

const isActive = (item) => {
    if (
        item.status === undefined ||
        item.status === null ||
        item.status === ""
    ) {
        return true;
    }

    return ["active", "1", "true"].includes(
        String(item.status).toLowerCase()
    );
};

const getCategoryName = (category) => {
    return (
        category.name ||
        category.category_name ||
        category.title ||
        "Category"
    );
};

const getCategorySlug = (category) => {
    return normalizeSlug(
        category.url ||
        category.slug ||
        category.category_slug ||
        category.name ||
        category.category_name ||
        category.title
    );
};

const getProductName = (product) => {
    return product.name || product.product_name || "Gift Card";
};

const getProductUrl = (product) => {
    return product.url || product.sku || product._id;
};

const safeExternalUrl = (url) => {
    if (!url || typeof url !== "string") return "";

    try {
        const parsed = new URL(url.trim());

        if (!["https:", "http:"].includes(parsed.protocol)) {
            return "";
        }

        return parsed.href;
    } catch {
        return "";
    }
};

const defaultSettings = {
    siteName: "Tranzift",
    logo: "",
    footerDescription:
        "Celebrate every moment with the perfect gift. Discover amazing brands, send digital gift cards and make every occasion unforgettable.",
    copyright: "",
    email: "",
    phone: "",
    address: "",
    facebook: "",
    instagram: "",
    linkedin: "",
    youtube: "",
};

const occasions = [
    { name: "Birthday Gifts", href: "/gift-cards?occasion=birthday" },
    { name: "Anniversary Gifts", href: "/gift-cards?occasion=anniversary" },
    { name: "Wedding Gifts", href: "/gift-cards?occasion=wedding" },
    { name: "Festive Gifts", href: "/gift-cards?occasion=festival" },
    { name: "Corporate Gifting", href: "/corporate-gifting" },
];

const supportLinks = [
    { name: "About Us", href: "/about" },
    { name: "Contact Us", href: "/contact" },
    { name: "FAQs", href: "/faq" },
    { name: "How It Works", href: "/how-it-works" },
    { name: "Track Gift Card", href: "/track-order" },
];

export default function Footer() {
    const [scrollProgress, setScrollProgress] = useState(0);
    const [email, setEmail] = useState("");

    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);

    const [settings, setSettings] = useState(defaultSettings);
    const [footerLoading, setFooterLoading] = useState(true);

    const fetchSiteSettings = useCallback(async (signal) => {
        try {
            const response = await fetch(SITE_SETTINGS_ENDPOINT, {
                method: "GET",
                headers: {
                    Accept: "application/json",
                },
                cache: "no-store",
                signal,
            });

            const result = await response.json();

            if (!response.ok || result?.success === false) {
                throw new Error(
                    result?.message || "Unable to load site settings."
                );
            }

            if (signal?.aborted) return;

            const data =
                result?.data?.settings ||
                result?.data?.siteSettings ||
                result?.data ||
                result?.settings ||
                {};

            setSettings({
                siteName: data.siteName || defaultSettings.siteName,
                logo: getImageUrl(data.logo),
                footerDescription:
                    data.footerDescription ||
                    defaultSettings.footerDescription,
                copyright: data.copyright || "",
                email: data.email || "",
                phone: data.phone || "",
                address: [
                    data.address,
                    data.city,
                    data.state,
                    data.pincode,
                    data.country,
                ]
                    .filter(Boolean)
                    .join(", "),
                facebook: safeExternalUrl(data.facebook),
                instagram: safeExternalUrl(data.instagram),
                linkedin: safeExternalUrl(data.linkedin),
                youtube: safeExternalUrl(data.youtube),
            });
        } catch (error) {
            if (error.name === "AbortError") return;

            console.error("Footer Site Settings Error:", error);
        }
    }, []);

    const fetchFooterData = useCallback(async (signal) => {
        try {
            const [categoriesResponse, productsResponse] =
                await Promise.all([
                    fetch(CATEGORIES_ENDPOINT, {
                        method: "GET",
                        headers: {
                            Accept: "application/json",
                        },
                        cache: "no-store",
                        signal,
                    }),

                    fetch(PRODUCTS_ENDPOINT, {
                        method: "GET",
                        headers: {
                            Accept: "application/json",
                        },
                        cache: "no-store",
                        signal,
                    }),
                ]);

            const [categoryResult, productResult] =
                await Promise.all([
                    categoriesResponse.json(),
                    productsResponse.json(),
                ]);

            if (
                !categoriesResponse.ok ||
                categoryResult.success === false
            ) {
                throw new Error(
                    categoryResult.message || "Unable to load categories."
                );
            }

            if (
                !productsResponse.ok ||
                productResult.success === false
            ) {
                throw new Error(
                    productResult.message || "Unable to load products."
                );
            }

            if (signal?.aborted) return;

            const categoryList = extractData(categoryResult, [
                "data",
                "categories",
            ]);

            const productList = extractData(productResult, [
                "data",
                "products",
            ]);

            setCategories(
                categoryList
                    .filter(isActive)
                    .filter((category) => getCategorySlug(category))
            );

            setProducts(
                productList
                    .filter(isActive)
                    .filter((product) => getProductUrl(product))
            );
        } catch (error) {
            if (error.name === "AbortError") return;

            console.error("Footer API Error:", error);
        } finally {
            if (!signal?.aborted) {
                setFooterLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        fetchSiteSettings(controller.signal);
        fetchFooterData(controller.signal);

        return () => controller.abort();
    }, [fetchSiteSettings, fetchFooterData]);

    useEffect(() => {
        const handleScroll = () => {
            const scrollTop = window.scrollY;

            const documentHeight =
                document.documentElement.scrollHeight -
                window.innerHeight;

            const progress =
                documentHeight > 0
                    ? Math.min(
                        100,
                        Math.max(0, (scrollTop / documentHeight) * 100)
                    )
                    : 0;

            setScrollProgress(progress);
        };

        handleScroll();

        window.addEventListener("scroll", handleScroll, {
            passive: true,
        });

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    const handleSubscribe = (event) => {
        event.preventDefault();

        if (!email.trim()) return;
    };

    const giftCategories = categories.slice(0, 5).map((category) => ({
        name: getCategoryName(category),
        href: `/categories/${getCategorySlug(category)}`,
    }));

    const popularBrands = [...products]
        .sort((a, b) => {
            const aFeatured =
                a.featured === true ||
                a.best_seller === true ||
                a.bestSeller === true;

            const bFeatured =
                b.featured === true ||
                b.best_seller === true ||
                b.bestSeller === true;

            return Number(bFeatured) - Number(aFeatured);
        })
        .slice(0, 4)
        .map((product) => ({
            name: `${getProductName(product)} Gift Card`,
            href: `/gift-cards/${encodeURIComponent(getProductUrl(product))}`,
        }));

    popularBrands.push({
        name: "Explore All Brands",
        href: "/gift-cards",
    });

    const socials = [
        {
            label: "Facebook",
            href: settings.facebook,
            icon: <IconBrandFacebook size={17} />,
        },
        {
            label: "Instagram",
            href: settings.instagram,
            icon: <IconBrandInstagram size={17} />,
        },
        {
            label: "LinkedIn",
            href: settings.linkedin,
            icon: <IconBrandLinkedin size={17} />,
        },
        {
            label: "YouTube",
            href: settings.youtube,
            icon: <IconBrandYoutube size={18} />,
        },
    ].filter((social) => social.href);

    const copyrightText = settings.copyright
        ? settings.copyright
            .replace(/\{year\}/gi, String(new Date().getFullYear()))
            .replace(/\{siteName\}/gi, settings.siteName)
        : `© ${new Date().getFullYear()} ${settings.siteName}. All rights reserved.`;

    return (
        <footer className="relative isolate overflow-hidden bg-[var(--website-primary,#51232D)] text-[var(--website-background,#F8F5EF)]">
            <div className="pointer-events-none absolute -left-40 -top-40 h-[450px] w-[450px] rounded-full bg-[var(--website-secondary,#B89559)] opacity-15 blur-[140px]" />

            <div className="pointer-events-none absolute -right-40 top-1/4 h-[450px] w-[450px] rounded-full bg-[var(--website-accent,#DCC18F)] opacity-10 blur-[140px]" />

            <div className="pointer-events-none absolute bottom-0 left-1/3 h-[250px] w-[450px] rounded-full bg-[var(--website-secondary,#B89559)] opacity-10 blur-[120px]" />

            <div className="relative mx-auto max-w-[1480px] px-5 sm:px-7 lg:px-10 xl:px-12">
                <div className="grid gap-10 py-12 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-[1.35fr_1fr_1fr_0.95fr_1.2fr] lg:gap-8 lg:py-14">
                    <div>
                        <Link
                            href="/"
                            aria-label={`${settings.siteName} Home`}
                            className="group flex h-[65px] w-[190px] items-center justify-start"
                        >
                            {settings.logo ? (
                                <img
                                    src={settings.logo}
                                    alt={settings.siteName}
                                    className="max-h-full max-w-full object-contain transition duration-300 group-hover:scale-[1.03]"
                                    onError={() =>
                                        setSettings((prev) => ({
                                            ...prev,
                                            logo: "",
                                        }))
                                    }
                                />
                            ) : (
                                <span className="flex items-center gap-3">
                                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--website-secondary,#B89559)] text-[var(--website-background,#F8F5EF)] shadow-lg">
                                        <IconGift size={27} stroke={1.7} />
                                    </span>
                                    <span className="text-lg font-bold text-[var(--website-background,#F8F5EF)]">
                                        {settings.siteName}
                                    </span>
                                </span>
                            )}
                        </Link>

                        <p className="mt-5 max-w-[290px] text-[13px] leading-[1.9] text-[var(--website-background,#F8F5EF)]/65">
                            {settings.footerDescription}
                        </p>

                        {socials.length > 0 && (
                            <div className="mt-6 flex items-center gap-2">
                                {socials.map((social) => (
                                    <a
                                        key={social.label}
                                        href={social.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={social.label}
                                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--website-background,#F8F5EF)]/15 bg-[var(--website-background,#F8F5EF)]/5 text-[var(--website-background,#F8F5EF)]/70 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--website-accent,#DCC18F)] hover:bg-[var(--website-secondary,#B89559)] hover:text-[var(--website-background,#F8F5EF)]"
                                    >
                                        {social.icon}
                                    </a>
                                ))}
                            </div>
                        )}

                        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[var(--website-accent,#DCC18F)]/25 bg-[var(--website-accent,#DCC18F)]/10 px-3 py-2">
                            <IconHeart
                                size={13}
                                className="text-[var(--website-accent,#DCC18F)]"
                            />
                            <span className="text-[10px] font-semibold tracking-wide text-[var(--website-background,#F8F5EF)]/70">
                                A little gift, a lot of happiness
                            </span>
                        </div>
                    </div>

                    <FooterColumn
                        title="Gift Categories"
                        subtitle="Find the perfect gift"
                        links={giftCategories}
                        icon={<IconGift size={15} />}
                        loading={footerLoading}
                    />

                    <FooterColumn
                        title="Popular Brands"
                        subtitle="Gifts they will love"
                        links={popularBrands}
                        icon={<IconBuildingStore size={15} />}
                        loading={footerLoading}
                    />

                    <FooterColumn
                        title="Gift By Occasion"
                        subtitle="Celebrate every moment"
                        links={occasions}
                        icon={<IconConfetti size={15} />}
                    />

                    <div>
                        <div className="mb-5">
                            <div className="flex items-center gap-2">
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--website-secondary,#B89559)]/20 text-[var(--website-accent,#DCC18F)]">
                                    <IconSparkles size={16} />
                                </span>

                                <h3 className="text-[12px] font-black uppercase tracking-[0.16em] text-[var(--website-background,#F8F5EF)]">
                                    Gift Inspiration
                                </h3>
                            </div>

                            <p className="mt-4 text-[13px] leading-6 text-[var(--website-background,#F8F5EF)]/65">
                                Discover new gift cards, special offers and
                                exciting gifting ideas delivered to your inbox.
                            </p>
                        </div>

                        <form onSubmit={handleSubscribe}>
                            <div className="flex h-[52px] items-center rounded-lg border border-[var(--website-background,#F8F5EF)]/20 bg-[var(--website-background,#F8F5EF)]/10 p-1 transition-all focus-within:border-[var(--website-accent,#DCC18F)]">
                                <IconMail
                                    size={17}
                                    className="ml-3 shrink-0 text-[var(--website-accent,#DCC18F)]"
                                />

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(event) =>
                                        setEmail(event.target.value)
                                    }
                                    placeholder="Your email address"
                                    required
                                    className="h-full min-w-0 flex-1 bg-transparent px-3 text-[12px] text-[var(--website-background,#F8F5EF)] outline-none placeholder:text-[var(--website-background,#F8F5EF)]/45"
                                />

                                <button
                                    type="submit"
                                    aria-label="Subscribe"
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--website-secondary,#B89559)] text-[var(--website-background,#F8F5EF)] transition-all hover:bg-[var(--website-accent,#DCC18F)] hover:text-[var(--website-primary,#51232D)]"
                                >
                                    <IconSend size={17} />
                                </button>
                            </div>
                        </form>

                        <div className="mt-3 flex items-center gap-2 text-[10px] text-[var(--website-background,#F8F5EF)]/50">
                            <IconShieldCheck
                                size={14}
                                className="text-[var(--website-accent,#DCC18F)]"
                            />
                            No spam. Unsubscribe anytime.
                        </div>

                        {(settings.email ||
                            settings.phone ||
                            settings.address) && (
                            <div className="mt-6 space-y-3 rounded-xl border border-[var(--website-background,#F8F5EF)]/15 bg-[var(--website-background,#F8F5EF)]/5 p-4">
                                <p className="text-[11px] font-bold text-[var(--website-background,#F8F5EF)]">
                                    Contact Information
                                </p>

                                {settings.email && (
                                    <a
                                        href={`mailto:${settings.email}`}
                                        className="flex items-center gap-2 break-all text-[11px] text-[var(--website-background,#F8F5EF)]/65 transition hover:text-[var(--website-accent,#DCC18F)]"
                                    >
                                        <IconMail
                                            size={14}
                                            className="shrink-0 text-[var(--website-accent,#DCC18F)]"
                                        />
                                        {settings.email}
                                    </a>
                                )}

                                {settings.phone && (
                                    <a
                                        href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
                                        className="flex items-center gap-2 text-[11px] text-[var(--website-background,#F8F5EF)]/65 transition hover:text-[var(--website-accent,#DCC18F)]"
                                    >
                                        <IconPhone
                                            size={14}
                                            className="shrink-0 text-[var(--website-accent,#DCC18F)]"
                                        />
                                        {settings.phone}
                                    </a>
                                )}

                                {settings.address && (
                                    <p className="flex items-start gap-2 text-[11px] leading-5 text-[var(--website-background,#F8F5EF)]/65">
                                        <IconMapPin
                                            size={14}
                                            className="mt-0.5 shrink-0 text-[var(--website-accent,#DCC18F)]"
                                        />
                                        {settings.address}
                                    </p>
                                )}
                            </div>
                        )}

                        <div className="mt-6 rounded-xl border border-[var(--website-background,#F8F5EF)]/15 bg-[var(--website-background,#F8F5EF)]/5 p-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--website-secondary,#B89559)]/20 text-[var(--website-accent,#DCC18F)]">
                                    <IconHeadset size={19} />
                                </div>

                                <div>
                                    <p className="text-[11px] font-bold text-[var(--website-background,#F8F5EF)]">
                                        Need gifting help?
                                    </p>

                                    <Link
                                        href="/contact"
                                        className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-[var(--website-accent,#DCC18F)] transition hover:text-[var(--website-background,#F8F5EF)]"
                                    >
                                        Contact our team
                                        <IconArrowRight size={12} />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-y border-[var(--website-background,#F8F5EF)]/15 py-6">
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 sm:gap-4">
                        <InfoCard
                            icon={<IconCreditCard size={20} />}
                            title="Instant Digital Delivery"
                            text="Get your gift cards delivered digitally."
                        />

                        <InfoCard
                            icon={<IconShieldCheck size={20} />}
                            title="Secure Payments"
                            text="Enjoy a safe and secure checkout."
                        />

                        <InfoCard
                            icon={<IconGift size={20} />}
                            title="Gifts for Everyone"
                            text="Explore gifts for every person and occasion."
                        />

                        <InfoCard
                            icon={<IconHeadset size={20} />}
                            title="Dedicated Support"
                            text="We are here whenever you need assistance."
                        />
                    </div>
                </div>

                <div className="grid gap-8 border-b border-[var(--website-background,#F8F5EF)]/15 py-8 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                        <p className="mb-4 text-[11px] font-black uppercase tracking-[0.15em] text-[var(--website-accent,#DCC18F)]">
                            Customer Support
                        </p>

                        <div className="flex flex-wrap gap-x-5 gap-y-3">
                            {supportLinks.map((item) => (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className="text-[11px] text-[var(--website-background,#F8F5EF)]/65 transition hover:text-[var(--website-accent,#DCC18F)]"
                                >
                                    {item.name}
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div>
                        <p className="mb-4 text-[11px] font-black uppercase tracking-[0.15em] text-[var(--website-accent,#DCC18F)]">
                            Popular Gifting
                        </p>

                        <div className="flex flex-wrap gap-x-5 gap-y-3">
                            <Link
                                href="/gift-cards"
                                className="text-[11px] text-[var(--website-background,#F8F5EF)]/65 transition hover:text-[var(--website-accent,#DCC18F)]"
                            >
                                Buy Gift Cards
                            </Link>

                            <Link
                                href="/gift-cards"
                                className="text-[11px] text-[var(--website-background,#F8F5EF)]/65 transition hover:text-[var(--website-accent,#DCC18F)]"
                            >
                                Digital Gift Cards
                            </Link>

                            <Link
                                href="/corporate-gifting"
                                className="text-[11px] text-[var(--website-background,#F8F5EF)]/65 transition hover:text-[var(--website-accent,#DCC18F)]"
                            >
                                Business Gifting
                            </Link>

                            <Link
                                href="/gift-cards"
                                className="text-[11px] text-[var(--website-background,#F8F5EF)]/65 transition hover:text-[var(--website-accent,#DCC18F)]"
                            >
                                Gift Card Offers
                            </Link>
                        </div>
                    </div>

                    <div>
                        <p className="mb-4 text-[11px] font-black uppercase tracking-[0.15em] text-[var(--website-accent,#DCC18F)]">
                            Our Promise
                        </p>

                        <p className="max-w-[310px] text-[11px] leading-6 text-[var(--website-background,#F8F5EF)]/60">
                            {settings.footerDescription}
                        </p>
                    </div>
                </div>

                <div className="flex flex-col gap-5 py-7 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-[11px] font-medium text-[var(--website-background,#F8F5EF)]/65">
                            {copyrightText}
                        </p>

                        <p className="mt-1.5 text-[10px] text-[var(--website-background,#F8F5EF)]/45">
                            {settings.siteName} — Thoughtful Gifting. Endless Happiness.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                        <Link
                            href="/privacy-policy"
                            className="text-[11px] font-medium text-[var(--website-background,#F8F5EF)]/60 transition hover:text-[var(--website-accent,#DCC18F)]"
                        >
                            Privacy Policy
                        </Link>

                        <Link
                            href="/terms"
                            className="text-[11px] font-medium text-[var(--website-background,#F8F5EF)]/60 transition hover:text-[var(--website-accent,#DCC18F)]"
                        >
                            Terms & Conditions
                        </Link>

                        <Link
                            href="/refund-policy"
                            className="text-[11px] font-medium text-[var(--website-background,#F8F5EF)]/60 transition hover:text-[var(--website-accent,#DCC18F)]"
                        >
                            Refund Policy
                        </Link>
                    </div>
                </div>
            </div>

            <button
                type="button"
                onClick={scrollToTop}
                aria-label="Back to top"
                className={`group fixed bottom-5 right-5 z-50 flex h-[52px] w-[52px] items-center justify-center rounded-full border border-[var(--website-accent,#DCC18F)]/50 bg-[var(--website-primary,#51232D)] text-[var(--website-background,#F8F5EF)] shadow-xl backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:scale-105 sm:bottom-7 sm:right-7 ${
                    scrollProgress > 5
                        ? "visible translate-y-0 opacity-100"
                        : "invisible translate-y-5 opacity-0"
                }`}
            >
                <svg
                    className="absolute inset-0 h-full w-full -rotate-90"
                    viewBox="0 0 52 52"
                >
                    <circle
                        cx="26"
                        cy="26"
                        r="22"
                        fill="none"
                        stroke="currentColor"
                        strokeOpacity="0.2"
                        strokeWidth="2.5"
                    />

                    <circle
                        cx="26"
                        cy="26"
                        r="22"
                        fill="none"
                        stroke="var(--website-accent, #DCC18F)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 22}
                        strokeDashoffset={
                            2 * Math.PI * 22 -
                            (scrollProgress / 100) * (2 * Math.PI * 22)
                        }
                        className="transition-[stroke-dashoffset] duration-150"
                    />
                </svg>

                <span className="absolute inset-[7px] rounded-full bg-[var(--website-primary,#51232D)] transition group-hover:bg-[var(--website-secondary,#B89559)]" />

                <IconArrowUp
                    size={19}
                    className="relative z-10 transition group-hover:-translate-y-0.5"
                />
            </button>
        </footer>
    );
}

function FooterColumn({
    title,
    subtitle,
    links,
    icon,
    loading = false,
}) {
    return (
        <div>
            <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--website-secondary,#B89559)]/20 text-[var(--website-accent,#DCC18F)]">
                    {icon}
                </span>

                <h3 className="text-[12px] font-black uppercase tracking-[0.13em] text-[var(--website-background,#F8F5EF)]">
                    {title}
                </h3>
            </div>

            <p className="mt-2 text-[10px] text-[var(--website-accent,#DCC18F)]/75">
                {subtitle}
            </p>

            <ul className="mt-5 space-y-3.5">
                {loading ? (
                    [1, 2, 3, 4, 5].map((item) => (
                        <li key={item}>
                            <div className="h-3 w-28 animate-pulse rounded bg-[var(--website-background,#F8F5EF)]/15" />
                        </li>
                    ))
                ) : links.length > 0 ? (
                    links.map((item) => (
                        <li key={`${item.name}-${item.href}`}>
                            <Link
                                href={item.href}
                                className="group inline-flex items-center gap-2 text-[12px] font-medium text-[var(--website-background,#F8F5EF)]/70 transition-all duration-300 hover:translate-x-1 hover:text-[var(--website-accent,#DCC18F)]"
                            >
                                <span>{item.name}</span>

                                <IconChevronRight
                                    size={13}
                                    className="translate-x-[-4px] opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                                />
                            </Link>
                        </li>
                    ))
                ) : (
                    <li className="text-[11px] text-[var(--website-background,#F8F5EF)]/50">
                        No items available
                    </li>
                )}
            </ul>
        </div>
    );
}

function InfoCard({ icon, title, text }) {
    return (
        <div className="group flex items-center gap-3 rounded-xl border border-transparent px-3 py-3 transition-all duration-300 hover:border-[var(--website-background,#F8F5EF)]/15 hover:bg-[var(--website-background,#F8F5EF)]/5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--website-background,#F8F5EF)]/10 text-[var(--website-accent,#DCC18F)] transition-all duration-300 group-hover:bg-[var(--website-secondary,#B89559)] group-hover:text-[var(--website-background,#F8F5EF)]">
                {icon}
            </div>

            <div className="min-w-0">
                <p className="text-[11px] font-bold text-[var(--website-background,#F8F5EF)]/90">
                    {title}
                </p>

                <p className="mt-1 text-[10px] leading-4 text-[var(--website-background,#F8F5EF)]/60">
                    {text}
                </p>
            </div>
        </div>
    );
}
