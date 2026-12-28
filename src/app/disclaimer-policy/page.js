
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
    ShieldCheck,
    FileText,
    Globe,
    LockKeyhole,
    ExternalLink,
    Scale,
    RefreshCw,
    Mail,
    Building2,
    AlertCircle,
    CheckCircle2,
    ChevronRight,
    BookOpen,
    List,
    Menu,
    X,
    ArrowUpRight,
    MessageCircle,
    ArrowRight,
    BadgeCheck,
    Landmark,
} from "lucide-react";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const WEBSITE_COLORS_API = `${API_URL}/api/website-colors`;

const DEFAULT_THEME = {
    primaryColor: "#51232D",
    secondaryColor: "#B89559",
    accentColor: "#DCC18F",
    backgroundColor: "#F8F5EF",
    surfaceColor: "#FFFFFF",
    textColor: "#35151D",
};

const sections = [
    {
        id: "no-warranty",
        title: "No Warranty",
        icon: ShieldCheck,
        content: [
            'The information, content, services, and materials on the Website are provided "as-is" and "as-available" without any warranties, either express or implied, including but not limited to the implied warranties of merchantability, fitness for a particular purpose, or non-infringement.',
            "We do not guarantee the accuracy, completeness, timeliness, or reliability of any information, content, or services on the Website. You acknowledge that any reliance on such information or services is at your own risk.",
        ],
    },
    {
        id: "services-products",
        title: "Services and Products",
        icon: Building2,
        content: [
            "The services offered on the Website, including recharges and bill payments, are subject to availability and may vary based on your location and our partnerships with service providers.",
            "We do not endorse or guarantee the availability, quality, or suitability of the services offered by third-party service providers, and we are not responsible for any transactions or issues that may arise from their services.",
        ],
    },
    {
        id: "security-privacy",
        title: "Security and Privacy",
        icon: LockKeyhole,
        content: [
            "We employ reasonable security measures to protect user information and transactions. However, we cannot guarantee the absolute security of data transmitted through the Internet or stored on our servers. You acknowledge and accept the inherent risks of online transactions.",
            "Your use of the Website is also governed by our Privacy Policy. By using the Website, you consent to the collection and use of your information as described in the Privacy Policy.",
        ],
        links: [
            {
                label: "Privacy Policy",
                href: "/privacy-policy",
            },
        ],
    },
    {
        id: "third-party-links",
        title: "Third-Party Links and Content",
        icon: ExternalLink,
        content: [
            "The Website may contain links to third-party websites or content that we do not control. We are not responsible for the content, policies, or practices of any third-party websites, and your use of such websites is at your own risk.",
        ],
    },
    {
        id: "limitation-liability",
        title: "Limitation of Liability",
        icon: Scale,
        content: [
            "To the fullest extent permitted by law, we shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly, or any loss of data, use, goodwill, or other intangible losses.",
        ],
    },
    {
        id: "changes-updates",
        title: "Changes and Updates",
        icon: RefreshCw,
        content: [
            "We reserve the right to modify, update, or change the Website, its content, services, or policies at any time without prior notice.",
        ],
    },
    {
        id: "jurisdiction",
        title: "Jurisdiction",
        icon: Landmark,
        content: [
            "This disclaimer shall be governed by and construed in accordance with the laws of Delhi. Any disputes arising from or related to this disclaimer or your use of the Website shall be subject to the exclusive jurisdiction of the courts of Delhi.",
        ],
    },
    {
        id: "contact-information",
        title: "Contact Information",
        icon: Mail,
        content: [
            "If you have any questions or concerns about this disclaimer, please contact us at support@tranzift.com.",
        ],
    },
];

function getThemeSettings(result) {
    return (
        result?.data?.settings ||
        result?.data?.websiteColors ||
        result?.settings ||
        result?.websiteColors ||
        result?.data ||
        result ||
        {}
    );
}

export default function DisclaimerPolicy() {
    const [theme, setTheme] = useState(DEFAULT_THEME);
    const [activeSection, setActiveSection] = useState("no-warranty");
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const loadWebsiteColors = async () => {
        try {
            const response = await fetch(WEBSITE_COLORS_API, {
                method: "GET",
                headers: { Accept: "application/json" },
                cache: "no-store",
            });

            if (!response.ok) {
                throw new Error("Unable to load website colors.");
            }

            const result = await response.json();
            const settings = getThemeSettings(result);

            setTheme({
                primaryColor:
                    settings.primaryColor || DEFAULT_THEME.primaryColor,
                secondaryColor:
                    settings.secondaryColor || DEFAULT_THEME.secondaryColor,
                accentColor:
                    settings.accentColor || DEFAULT_THEME.accentColor,
                backgroundColor:
                    settings.backgroundColor || DEFAULT_THEME.backgroundColor,
                surfaceColor:
                    settings.surfaceColor || DEFAULT_THEME.surfaceColor,
                textColor:
                    settings.textColor || DEFAULT_THEME.textColor,
            });
        } catch (error) {
            console.error("Website colors loading error:", error);
        }
    };

    useEffect(() => {
        loadWebsiteColors();

        const handleWebsiteColorsUpdated = () => loadWebsiteColors();

        window.addEventListener(
            "websiteColorsUpdated",
            handleWebsiteColorsUpdated
        );

        return () => {
            window.removeEventListener(
                "websiteColorsUpdated",
                handleWebsiteColorsUpdated
            );
        };
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            let current = sections[0].id;

            sections.forEach((section) => {
                const element = document.getElementById(section.id);

                if (
                    element &&
                    element.getBoundingClientRect().top <= 190
                ) {
                    current = section.id;
                }
            });

            setActiveSection(current);
        };

        window.addEventListener("scroll", handleScroll, {
            passive: true,
        });

        handleScroll();

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const navigateToSection = (id) => {
        setActiveSection(id);
        setMobileMenuOpen(false);

        const element = document.getElementById(id);

        if (element) {
            const top =
                element.getBoundingClientRect().top +
                window.scrollY -
                110;

            window.scrollTo({
                top,
                behavior: "smooth",
            });
        }
    };

    const activeIndex = sections.findIndex(
        (section) => section.id === activeSection
    );

    const progress =
        ((activeIndex + 1) / sections.length) * 100;

    const renderParagraph = (paragraph, index) => {
        const email = "support@tranzift.com";
        const privacyPolicy = "Privacy Policy";

        if (paragraph.includes(email)) {
            const parts = paragraph.split(email);

            return (
                <p key={index}>
                    {parts[0]}
                    <a
                        href={`mailto:${email}`}
                        className="font-semibold text-[var(--website-primary)] underline decoration-[var(--website-secondary)] underline-offset-4 transition hover:opacity-70"
                    >
                        {email}
                    </a>
                    {parts[1]}
                </p>
            );
        }

        if (paragraph.includes(privacyPolicy)) {
            const parts = paragraph.split(privacyPolicy);

            return (
                <p key={index}>
                    {parts[0]}
                    <Link
                        href="/privacy-policy"
                        className="font-semibold text-[var(--website-primary)] underline decoration-[var(--website-secondary)] underline-offset-4 transition hover:opacity-70"
                    >
                        {privacyPolicy}
                    </Link>
                    {parts[1]}
                </p>
            );
        }

        return <p key={index}>{paragraph}</p>;
    };

    return (
        <main
            className="min-h-screen bg-[var(--website-background)] font-sans text-[var(--website-text)]"
            style={{
                "--website-primary": theme.primaryColor,
                "--website-secondary": theme.secondaryColor,
                "--website-accent": theme.accentColor,
                "--website-background": theme.backgroundColor,
                "--website-surface": theme.surfaceColor,
                "--website-text": theme.textColor,
            }}
        >
            <section className="relative isolate overflow-hidden bg-[var(--website-primary)] text-white">
                <div className="pointer-events-none absolute -right-28 -top-32 h-72 w-72 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -bottom-48 left-1/3 h-80 w-80 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute right-1/4 top-0 h-56 w-56 rounded-full bg-white/5 blur-3xl" />

                <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
                    <div className="max-w-2xl">
                        <div className="mb-3 flex items-center gap-3">
                            <span className="h-px w-8 bg-[var(--website-accent)]" />

                            <span className="text-[10px] font-bold uppercase tracking-[3px] text-[var(--website-accent)]">
                                Website Information
                            </span>

                            <ShieldCheck
                                size={13}
                                className="text-[var(--website-accent)]"
                            />
                        </div>

                        <h1 className="font-serif text-[29px] font-medium leading-[1.15] tracking-tight sm:text-[37px] lg:text-[43px]">
                            Disclaimer for
                            <span className="mt-1 block font-normal italic text-[var(--website-accent)]">
                                Tranzift.com
                            </span>
                        </h1>

                        <p className="mt-3 max-w-xl text-[12px] leading-6 text-white/75 sm:text-[13px]">
                            By accessing and using the Tranzift.com website
                            (the "Website"), operated by Aashiya Technologies
                            Private Limited ("we," "us," or "our"), you agree
                            to comply with and be bound by the following
                            disclaimer. If you do not agree with this
                            disclaimer, please refrain from using our services.
                        </p>

                        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2.5 text-[10px] font-semibold text-white/85 sm:text-[11px]">
                            <span className="flex items-center gap-1.5">
                                <CheckCircle2
                                    size={14}
                                    className="text-[var(--website-accent)]"
                                />
                                Website Information
                            </span>

                            <span className="flex items-center gap-1.5">
                                <ShieldCheck
                                    size={14}
                                    className="text-[var(--website-accent)]"
                                />
                                Security Awareness
                            </span>

                            <span className="flex items-center gap-1.5">
                                <Scale
                                    size={14}
                                    className="text-[var(--website-accent)]"
                                />
                                Legal Information
                            </span>
                        </div>

                        <div className="mt-6 grid max-w-md grid-cols-3 gap-3 border-t border-white/15 pt-5">
                            <div>
                                <p className="font-serif text-2xl font-semibold text-[var(--website-accent)]">
                                    {String(sections.length).padStart(2, "0")}
                                </p>
                                <p className="mt-1 text-[9px] text-white/65 sm:text-[10px]">
                                    Policy sections
                                </p>
                            </div>

                            <div>
                                <ShieldCheck
                                    size={19}
                                    className="text-[var(--website-accent)]"
                                />
                                <p className="mt-2 text-[9px] text-white/65 sm:text-[10px]">
                                    Website usage
                                </p>
                            </div>

                            <div>
                                <LockKeyhole
                                    size={19}
                                    className="text-[var(--website-accent)]"
                                />
                                <p className="mt-2 text-[9px] text-white/65 sm:text-[10px]">
                                    Security awareness
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="border-b border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] bg-[var(--website-surface)]">
                <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 text-[11px] sm:px-6 lg:px-8">
                    <Link
                        href="/"
                        className="font-medium opacity-55 transition hover:text-[var(--website-primary)] hover:opacity-100"
                    >
                        Home
                    </Link>

                    <ChevronRight size={12} className="opacity-35" />

                    <span className="font-semibold text-[var(--website-primary)]">
                        Disclaimer Policy
                    </span>
                </div>
            </div>

            <section className="mx-auto max-w-7xl px-4 pt-7 sm:px-6 lg:px-8 lg:pt-8">
                <div className="grid gap-2.5 sm:grid-cols-3 sm:gap-3">
                    {[
                        {
                            icon: ShieldCheck,
                            title: "Website Disclaimer",
                            description:
                                "Understand the terms of using our website.",
                        },
                        {
                            icon: Globe,
                            title: "Third-Party Services",
                            description:
                                "Information about external websites and services.",
                        },
                        {
                            icon: LockKeyhole,
                            title: "Security & Privacy",
                            description:
                                "Learn about online security and privacy.",
                        },
                    ].map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={index}
                                className="group flex items-start gap-3 rounded-xl border border-[color-mix(in_srgb,var(--website-secondary)_20%,white)] bg-[var(--website-surface)] p-3 transition duration-300 hover:-translate-y-0.5 hover:border-[var(--website-accent)] hover:shadow-sm"
                            >
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--website-secondary)_14%,var(--website-background))] text-[var(--website-secondary)] transition group-hover:bg-[var(--website-primary)] group-hover:text-white">
                                    <Icon size={17} strokeWidth={1.7} />
                                </div>

                                <div>
                                    <h3 className="text-[12px] font-bold text-[var(--website-primary)]">
                                        {item.title}
                                    </h3>

                                    <p className="mt-1 text-[11px] leading-5 opacity-60">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--website-secondary)_25%,white)] bg-[var(--website-surface)] p-4 sm:p-5">
                    <div className="pointer-events-none absolute -right-12 -top-20 h-48 w-48 rounded-full bg-[color-mix(in_srgb,var(--website-secondary)_10%,transparent)] blur-3xl" />

                    <div className="relative">
                        <div className="mb-3 flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--website-secondary)_15%,var(--website-background))] text-[var(--website-secondary)]">
                                <BookOpen size={16} />
                            </div>

                            <span className="text-[9px] font-bold uppercase tracking-[2px] text-[var(--website-secondary)]">
                                Welcome to Tranzift
                            </span>
                        </div>

                        <h2 className="font-serif text-xl font-semibold tracking-tight text-[var(--website-primary)] sm:text-2xl">
                            About This Disclaimer
                        </h2>

                        <div className="mt-3 max-w-5xl space-y-2.5 text-[12px] leading-6 text-[var(--website-text)] opacity-75 sm:text-[13px]">
                            <p>
                                This Disclaimer outlines the terms and
                                limitations associated with accessing and
                                using Tranzift.com, operated by Aashiya
                                Technologies Private Limited.
                            </p>

                            <p>
                                The information, content, products and
                                services available on our Website are
                                provided subject to the conditions
                                described in this Disclaimer.
                            </p>

                            <p>
                                By continuing to access or use our Website,
                                you acknowledge that you have read and
                                understood this Disclaimer.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
                <div className="mb-5">
                    <div className="mb-2 flex items-center gap-2">
                        <span className="h-px w-7 bg-[var(--website-secondary)]" />

                        <span className="text-[9px] font-bold uppercase tracking-[2px] text-[var(--website-secondary)]">
                            Disclaimer Information
                        </span>

                        <FileText
                            size={12}
                            className="text-[var(--website-secondary)]"
                        />
                    </div>

                    <h2 className="font-serif text-xl font-semibold tracking-tight text-[var(--website-primary)] sm:text-2xl">
                        Understanding Our Disclaimer
                    </h2>

                    <p className="mt-1.5 text-[11px] leading-5 opacity-60 sm:text-[12px]">
                        Important information regarding website content,
                        services, security, third-party links and legal
                        limitations.
                    </p>
                </div>

                <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[245px_minmax(0,1fr)] lg:gap-6">
                    <aside className="h-fit lg:sticky lg:top-24">
                        <div className="overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--website-secondary)_20%,white)] bg-[var(--website-surface)] shadow-[0_3px_12px_rgba(81,35,45,0.04)]">
                            <div className="bg-[var(--website-primary)] px-3.5 py-3.5 text-white">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10">
                                            <List size={15} />
                                        </div>

                                        <div>
                                            <h3 className="text-[11px] font-bold">
                                                Table of Contents
                                            </h3>

                                            <p className="mt-0.5 text-[9px] text-white/60">
                                                Disclaimer navigation
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setMobileMenuOpen(!mobileMenuOpen)
                                        }
                                        className="rounded-md border border-white/15 p-1.5 text-white transition hover:bg-white/10 lg:hidden"
                                        aria-label="Toggle contents"
                                    >
                                        {mobileMenuOpen ? (
                                            <X size={15} />
                                        ) : (
                                            <Menu size={15} />
                                        )}
                                    </button>
                                </div>

                                <div className="mt-3">
                                    <div className="mb-1.5 flex items-center justify-between text-[9px] font-medium text-white/65">
                                        <span>Reading progress</span>

                                        <span>
                                            {String(activeIndex + 1).padStart(2, "0")}{" "}
                                            /{" "}
                                            {String(sections.length).padStart(2, "0")}
                                        </span>
                                    </div>

                                    <div className="h-1 overflow-hidden rounded-full bg-white/15">
                                        <div
                                            className="h-full rounded-full bg-[var(--website-accent)] transition-all duration-300"
                                            style={{
                                                width: `${progress}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <nav
                                className={`p-2 ${
                                    mobileMenuOpen
                                        ? "block"
                                        : "hidden lg:block"
                                }`}
                            >
                                <p className="mb-1.5 px-2 pt-1 text-[9px] font-bold uppercase tracking-[1.5px] opacity-40">
                                    Disclaimer Sections
                                </p>

                                <div className="space-y-0.5">
                                    {sections.map((section, index) => {
                                        const active =
                                            activeSection === section.id;

                                        return (
                                            <button
                                                key={section.id}
                                                type="button"
                                                onClick={() =>
                                                    navigateToSection(section.id)
                                                }
                                                className={`group relative flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left transition ${
                                                    active
                                                        ? "bg-[color-mix(in_srgb,var(--website-secondary)_13%,var(--website-background))] text-[var(--website-primary)]"
                                                        : "text-[var(--website-text)] opacity-65 hover:bg-[var(--website-background)] hover:opacity-100"
                                                }`}
                                            >
                                                <span
                                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[9px] font-bold ${
                                                        active
                                                            ? "bg-[var(--website-primary)] text-white"
                                                            : "bg-[var(--website-background)] opacity-70"
                                                    }`}
                                                >
                                                    {String(index + 1).padStart(2, "0")}
                                                </span>

                                                <span className="min-w-0 flex-1 text-[10px] font-semibold leading-[1.45]">
                                                    {section.title}
                                                </span>

                                                <ChevronRight
                                                    size={12}
                                                    className={`shrink-0 ${
                                                        active
                                                            ? "text-[var(--website-secondary)]"
                                                            : "opacity-30"
                                                    }`}
                                                />
                                            </button>
                                        );
                                    })}
                                </div>
                            </nav>

                            <div className="border-t border-[color-mix(in_srgb,var(--website-text)_9%,transparent)] p-2.5">
                                <div className="flex items-start gap-2 rounded-lg bg-[var(--website-background)] p-2.5">
                                    <ShieldCheck
                                        size={15}
                                        className="mt-0.5 shrink-0 text-[var(--website-secondary)]"
                                    />

                                    <div>
                                        <h4 className="text-[10px] font-bold text-[var(--website-primary)]">
                                            Important Notice
                                        </h4>

                                        <p className="mt-1 text-[9px] leading-4 opacity-60">
                                            Please review the disclaimer
                                            before using our website.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <a
                            href="mailto:support@tranzift.com"
                            className="mt-2.5 flex items-center justify-between rounded-xl border border-[color-mix(in_srgb,var(--website-secondary)_25%,white)] bg-[var(--website-surface)] px-3 py-2.5 transition hover:border-[var(--website-secondary)]"
                        >
                            <div className="flex items-center gap-2">
                                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--website-secondary)_13%,var(--website-background))] text-[var(--website-secondary)]">
                                    <Mail size={14} />
                                </div>

                                <div>
                                    <p className="text-[10px] font-bold text-[var(--website-primary)]">
                                        Need help?
                                    </p>

                                    <p className="mt-0.5 text-[9px] opacity-55">
                                        Contact our support team
                                    </p>
                                </div>
                            </div>

                            <ArrowUpRight
                                size={14}
                                className="text-[var(--website-secondary)]"
                            />
                        </a>
                    </aside>

                    <div className="min-w-0">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[color-mix(in_srgb,var(--website-secondary)_18%,white)] bg-[var(--website-surface)] px-3.5 py-3">
                            <div>
                                <p className="text-[9px] font-bold uppercase tracking-[1.5px] text-[var(--website-secondary)]">
                                    Official Document
                                </p>

                                <h3 className="mt-0.5 font-serif text-base font-semibold text-[var(--website-primary)]">
                                    Disclaimer Details
                                </h3>
                            </div>

                            <div className="flex items-center gap-1.5 rounded-lg bg-[var(--website-background)] px-2.5 py-1.5 text-[9px] font-bold text-[var(--website-primary)]">
                                <FileText
                                    size={12}
                                    className="text-[var(--website-secondary)]"
                                />

                                {sections.length} Sections
                            </div>
                        </div>

                        <div className="space-y-3">
                            {sections.map((section, index) => {
                                const Icon = section.icon;
                                const active =
                                    activeSection === section.id;

                                return (
                                    <article
                                        id={section.id}
                                        key={section.id}
                                        className={`scroll-mt-24 overflow-hidden rounded-xl border bg-[var(--website-surface)] transition duration-300 ${
                                            active
                                                ? "border-[color-mix(in_srgb,var(--website-secondary)_55%,transparent)] shadow-[0_4px_16px_rgba(81,35,45,0.05)]"
                                                : "border-[color-mix(in_srgb,var(--website-secondary)_18%,white)]"
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5 border-b border-[color-mix(in_srgb,var(--website-text)_8%,transparent)] px-3.5 py-3 sm:px-4">
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--website-secondary)_14%,var(--website-background))] text-[var(--website-secondary)]">
                                                <Icon size={16} strokeWidth={1.7} />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p className="mb-0.5 text-[8px] font-bold uppercase tracking-[1.5px] text-[var(--website-secondary)]">
                                                    Section{" "}
                                                    {String(index + 1).padStart(2, "0")}
                                                </p>

                                                <h3 className="font-serif text-[15px] font-semibold leading-snug tracking-tight text-[var(--website-primary)] sm:text-base">
                                                    {section.title}
                                                </h3>
                                            </div>

                                            <span className="hidden font-serif text-lg font-semibold text-[color-mix(in_srgb,var(--website-secondary)_35%,transparent)] sm:block">
                                                {String(index + 1).padStart(2, "0")}
                                            </span>
                                        </div>

                                        <div className="px-3.5 py-4 sm:px-4 sm:py-5">
                                            <div className="space-y-2.5 text-[12px] font-normal leading-6 text-[var(--website-text)] opacity-75 sm:text-[13px]">
                                                {section.content?.map(
                                                    (paragraph, paragraphIndex) =>
                                                        renderParagraph(
                                                            paragraph,
                                                            paragraphIndex
                                                        )
                                                )}
                                            </div>

                                            {section.links && (
                                                <div className="mt-4 flex flex-wrap gap-2">
                                                    {section.links.map((link) => (
                                                        <Link
                                                            key={link.href}
                                                            href={link.href}
                                                            className="inline-flex items-center gap-2 rounded-lg border border-[color-mix(in_srgb,var(--website-secondary)_25%,white)] bg-[var(--website-background)] px-3 py-2 text-[11px] font-semibold text-[var(--website-primary)] transition hover:border-[var(--website-secondary)]"
                                                        >
                                                            {link.label}

                                                            <ArrowUpRight
                                                                size={13}
                                                                className="text-[var(--website-secondary)]"
                                                            />
                                                        </Link>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 pb-9 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-xl bg-[linear-gradient(115deg,var(--website-primary),var(--website-secondary))] p-5 text-white sm:p-6">
                    <div className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full border border-white/10" />
                    <div className="pointer-events-none absolute -bottom-32 right-1/3 h-56 w-56 rounded-full border border-white/10" />

                    <div className="relative flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
                        <div className="max-w-xl">
                            <div className="mb-2.5 flex items-center gap-2 text-[var(--website-accent)]">
                                <MessageCircle size={15} />

                                <span className="text-[9px] font-bold uppercase tracking-[2px]">
                                    Need Assistance?
                                </span>
                            </div>

                            <h2 className="font-serif text-xl font-semibold leading-tight tracking-tight sm:text-2xl">
                                Have Questions About Our Disclaimer?
                            </h2>

                            <p className="mt-2 text-[11px] leading-6 text-white/75 sm:text-[12px]">
                                If you have any questions or concerns
                                about this disclaimer, our support team
                                is available to assist you.
                            </p>

                            <a
                                href="mailto:support@tranzift.com"
                                className="mt-2 inline-block text-[11px] font-semibold text-[var(--website-accent)] underline underline-offset-4"
                            >
                                support@tranzift.com
                            </a>
                        </div>

                        <Link
                            href="/contact"
                            className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--website-accent)] px-5 py-2.5 text-[10px] font-bold uppercase tracking-[1px] text-[var(--website-primary)] transition hover:-translate-y-0.5 hover:brightness-110"
                        >
                            Contact Us

                            <ArrowRight
                                size={13}
                                className="transition-transform group-hover:translate-x-1"
                            />
                        </Link>
                    </div>
                </div>
            </section>

            <footer className="border-t border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] bg-[var(--website-surface)]">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2.5 px-4 py-5 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--website-primary)]">
                        <BadgeCheck
                            size={15}
                            className="text-[var(--website-secondary)]"
                        />

                        Tranzift Disclaimer Information
                    </div>

                    <p className="text-[10px] opacity-55">
                        © 2026 Aashiya Technologies Private Limited. All
                        rights reserved.
                    </p>
                </div>
            </footer>
        </main>
    );
}
