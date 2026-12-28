
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
    ShieldCheck,
    RefreshCw,
    MessageCircle,
    ArrowRight,
    CheckCircle2,
    ChevronRight,
    Mail,
    FileCheck,
    Building2,
    Clock,
    CreditCard,
    Wallet,
    AlertCircle,
    BadgeCheck,
    Receipt,
    Headset,
    Ban,
    CalendarDays,
    FileText,
    List,
    Menu,
    X,
    ArrowUpRight,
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
        id: "recharges-bill-payments",
        title: "Recharges and Bill Payments",
        icon: CreditCard,
        content: [
            "You may not request the cancellation of a recharge or bill payment transaction once the transaction is completed.",
            "To initiate a cancellation request in case of an eligible transaction, please contact our customer support team at support@tranzift.com. Provide the relevant transaction details, including the transaction ID or reference number.",
            "Upon receiving a payment against a failed transaction or a technical error, the refund will be initiated automatically. We will process the refund amount to your original payment method. Please allow 07 business days for the refund to be processed.",
            "For some services, especially prepaid mobile recharges, the cancellation and refund policies may also be subject to the terms and conditions of the service provider. We will do our best to assist you in such cases, but we recommend reviewing the specific service provider's policies as well.",
        ],
        bullets: [
            "Completed recharge transactions cannot generally be cancelled.",
            "Cancellation requests must include the transaction ID or reference number.",
            "Eligible failed transactions and technical errors will be considered for automatic refunds.",
            "Service provider terms and conditions may also apply.",
        ],
    },
    {
        id: "cancellation-request",
        title: "Cancellation Request",
        icon: FileText,
        content: [
            "Customers who believe that their transaction is eligible for cancellation may contact our customer support team at support@tranzift.com.",
            "Please provide the relevant transaction details so that our team can review your request and determine whether cancellation is possible.",
        ],
        bullets: [
            "Registered email address or contact number.",
            "Transaction ID or reference number.",
            "Date of the transaction.",
            "Transaction amount.",
            "A brief explanation of the cancellation request.",
        ],
        after: [
            "Submitting a cancellation request does not automatically guarantee approval. All requests are subject to transaction status and applicable service provider conditions.",
        ],
    },
    {
        id: "refund-process",
        title: "Refund Process",
        icon: Wallet,
        content: [
            "Upon receiving a payment against a failed transaction or a technical error, the refund will be initiated automatically after the transaction has been verified.",
            "The eligible refund amount will be processed to your original payment method.",
            "Please allow 07 business days for the refund to be processed.",
        ],
        bullets: [
            "Failed transaction verification.",
            "Confirmation of payment received.",
            "Initiation of eligible refund.",
            "Processing through the original payment method.",
        ],
        after: [
            "The time required for the refunded amount to appear in your account may also depend on your bank or payment service provider.",
        ],
    },
    {
        id: "refund-timeframe",
        title: "Refund Timeframe",
        icon: Clock,
        content: [
            "For eligible failed transactions or technical errors, refunds will be initiated automatically after verification.",
            "Please allow 07 business days for the refund to be processed.",
            "The final credit time may depend on your bank, card issuer or payment service provider.",
        ],
        bullets: [
            "Refund processing starts after successful verification.",
            "Banking and payment provider processing times may vary.",
            "Weekends and public holidays may affect the final credit date.",
            "Additional verification may result in processing delays.",
        ],
    },
    {
        id: "original-payment-method",
        title: "Refund Method",
        icon: CreditCard,
        content: [
            "Eligible refunds will be processed to your original payment method, wherever supported by the relevant payment provider.",
            "The refund will be handled according to the payment channel and applicable financial institution procedures.",
        ],
        bullets: [
            "UPI payments may be refunded to the original linked account.",
            "Debit and credit card payments may be refunded to the original card account.",
            "Net banking payments may be refunded to the relevant bank account or payment source.",
            "Other payment methods will be handled according to the respective provider's procedures.",
        ],
    },
    {
        id: "service-provider-policies",
        title: "Service Provider Policies",
        icon: Building2,
        content: [
            "For some services, especially prepaid mobile recharges and bill payments, cancellation and refund policies may also be subject to the terms and conditions of the respective service provider.",
            "We will do our best to assist customers in such cases. However, the final resolution may depend on the applicable service provider policies.",
        ],
        bullets: [
            "Service-specific cancellation conditions may apply.",
            "Third-party service providers may have separate refund procedures.",
            "Some completed transactions may not be reversible.",
            "Customers are encouraged to review the relevant provider's terms.",
        ],
    },
    {
        id: "exceptions",
        title: "Exceptions",
        icon: AlertCircle,
        content: [
            "There may be exceptions to this policy based on specific circumstances or third-party provider policies.",
            "We will handle each eligible cancellation request on a case-by-case basis to ensure fairness and customer satisfaction.",
            "Technical errors or other exceptional circumstances may be reviewed separately, depending on the transaction details.",
        ],
    },
    {
        id: "user-responsibility",
        title: "User Responsibility",
        icon: ShieldCheck,
        content: [
            "Users are responsible for reviewing transaction details carefully before finalizing payments or recharge purchases.",
            "Please ensure that all recipient information and bill details are accurate before completing a transaction.",
        ],
        bullets: [
            "Verify the recipient's mobile number or account details.",
            "Double-check bill amounts before making payment.",
            "Review transaction details before confirmation.",
            "Keep transaction IDs and payment references for future assistance.",
        ],
    },
    {
        id: "policy-changes",
        title: "Changes to This Cancellation Policy",
        icon: CalendarDays,
        content: [
            "Tranzift.com reserves the right to modify this cancellation policy at any time.",
            "Any updated version of this policy will be published on this page.",
            "Please refer to the latest version of our policy on our website for updates.",
            "Customers are encouraged to review this page periodically to stay informed about cancellation terms and procedures.",
        ],
    },
    {
        id: "contact-support",
        title: "Contact Information",
        icon: Headset,
        content: [
            "If you have any questions or need further assistance regarding cancellations, please do not hesitate to contact our customer support team.",
            "We are here to assist you and provide clarity on our cancellation policies.",
        ],
        bullets: [
            "Email: support@tranzift.com",
            "Website: https://tranzift.com/",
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

export default function CancellationPolicy() {
    const [theme, setTheme] = useState(DEFAULT_THEME);
    const [activeSection, setActiveSection] = useState(
        "recharges-bill-payments"
    );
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
        const website = "https://tranzift.com/";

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

        if (paragraph.includes(website)) {
            const parts = paragraph.split(website);

            return (
                <p key={index}>
                    {parts[0]}
                    <a
                        href={website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[var(--website-primary)] underline decoration-[var(--website-secondary)] underline-offset-4 transition hover:opacity-70"
                    >
                        {website}
                    </a>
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
                                Customer Care
                            </span>

                            <RefreshCw
                                size={13}
                                className="text-[var(--website-accent)]"
                            />
                        </div>

                        <h1 className="font-serif text-[29px] font-medium leading-[1.15] tracking-tight sm:text-[37px] lg:text-[43px]">
                            Cancellation Policy,
                            <span className="mt-1 block font-normal italic text-[var(--website-accent)]">
                                Simple & Transparent.
                            </span>
                        </h1>

                        <p className="mt-3 max-w-xl text-[12px] leading-6 text-white/75 sm:text-[13px]">
                            At Tranzift, we understand that circumstances may
                            change, and you may need to cancel a transaction
                            or service. We strive to make the cancellation
                            process as straightforward as possible for our
                            customers. Please review our cancellation policy
                            below.
                        </p>

                        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2.5 text-[10px] font-semibold text-white/85 sm:text-[11px]">
                            <span className="flex items-center gap-1.5">
                                <CheckCircle2
                                    size={14}
                                    className="text-[var(--website-accent)]"
                                />
                                Clear cancellation terms
                            </span>

                            <span className="flex items-center gap-1.5">
                                <ShieldCheck
                                    size={14}
                                    className="text-[var(--website-accent)]"
                                />
                                Secure transactions
                            </span>

                            <span className="flex items-center gap-1.5">
                                <Headset
                                    size={14}
                                    className="text-[var(--website-accent)]"
                                />
                                Customer assistance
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
                                <RefreshCw
                                    size={19}
                                    className="text-[var(--website-accent)]"
                                />
                                <p className="mt-2 text-[9px] text-white/65 sm:text-[10px]">
                                    Cancellation guidance
                                </p>
                            </div>

                            <div>
                                <CreditCard
                                    size={19}
                                    className="text-[var(--website-accent)]"
                                />
                                <p className="mt-2 text-[9px] text-white/65 sm:text-[10px]">
                                    Payment support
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
                        Cancellation Policy
                    </span>
                </div>
            </div>

            <section className="mx-auto max-w-7xl px-4 pt-7 sm:px-6 lg:px-8 lg:pt-8">
                <div className="grid gap-2.5 sm:grid-cols-3 sm:gap-3">
                    {[
                        {
                            icon: Ban,
                            title: "Cancellation Rules",
                            description:
                                "Understand when a transaction can be cancelled.",
                        },
                        {
                            icon: Wallet,
                            title: "Refund Processing",
                            description:
                                "Learn about eligible refunds and processing.",
                        },
                        {
                            icon: Headset,
                            title: "Customer Support",
                            description:
                                "Get assistance with cancellation requests.",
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
                                <Receipt size={16} />
                            </div>

                            <span className="text-[9px] font-bold uppercase tracking-[2px] text-[var(--website-secondary)]">
                                Welcome to Tranzift
                            </span>
                        </div>

                        <h2 className="font-serif text-xl font-semibold tracking-tight text-[var(--website-primary)] sm:text-2xl">
                            About Our Cancellation Policy
                        </h2>

                        <div className="mt-3 max-w-5xl space-y-2.5 text-[12px] leading-6 text-[var(--website-text)] opacity-75 sm:text-[13px]">
                            <p>
                                This Cancellation Policy explains the
                                conditions and procedures applicable to
                                cancellation requests for transactions and
                                services available through Tranzift.
                            </p>

                            <p>
                                We understand that circumstances may change.
                                Our aim is to make the cancellation process
                                straightforward while ensuring that each
                                request is handled according to the
                                transaction status and applicable terms.
                            </p>

                            <p>
                                Cancellation and refund eligibility may vary
                                depending on the service, transaction status
                                and terms of the relevant service provider.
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
                            Cancellation Information
                        </span>

                        <RefreshCw
                            size={12}
                            className="text-[var(--website-secondary)]"
                        />
                    </div>

                    <h2 className="font-serif text-xl font-semibold tracking-tight text-[var(--website-primary)] sm:text-2xl">
                        Understanding Our Cancellation Process
                    </h2>

                    <p className="mt-1.5 text-[11px] leading-5 opacity-60 sm:text-[12px]">
                        Everything you need to know about cancellation
                        requests, failed transactions, refunds and
                        customer assistance at Tranzift.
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
                                                Cancellation navigation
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
                                    Policy Sections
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
                                            Transparent Process
                                        </h4>

                                        <p className="mt-1 text-[9px] leading-4 opacity-60">
                                            Every cancellation request is
                                            reviewed according to applicable
                                            terms.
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
                                    Cancellation Policy Details
                                </h3>
                            </div>

                            <div className="flex items-center gap-1.5 rounded-lg bg-[var(--website-background)] px-2.5 py-1.5 text-[9px] font-bold text-[var(--website-primary)]">
                                <FileCheck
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

                                            {section.bullets && (
                                                <div className="mt-4 space-y-1.5">
                                                    {section.bullets.map(
                                                        (item, bulletIndex) => (
                                                            <div
                                                                key={bulletIndex}
                                                                className="flex items-start gap-2 rounded-lg border border-[color-mix(in_srgb,var(--website-secondary)_12%,white)] bg-[var(--website-background)] px-2.5 py-2.5"
                                                            >
                                                                <CheckCircle2
                                                                    size={13}
                                                                    className="mt-1 shrink-0 text-[var(--website-secondary)]"
                                                                    strokeWidth={2}
                                                                />

                                                                <p className="text-[11px] font-normal leading-5 text-[var(--website-text)] opacity-80 sm:text-[12px]">
                                                                    {item}
                                                                </p>
                                                            </div>
                                                        )
                                                    )}
                                                </div>
                                            )}

                                            {section.after && (
                                                <div className="mt-4 space-y-2.5 border-t border-[color-mix(in_srgb,var(--website-text)_9%,transparent)] pt-4 text-[12px] font-normal leading-6 text-[var(--website-text)] opacity-75 sm:text-[13px]">
                                                    {section.after.map(
                                                        (paragraph, paragraphIndex) =>
                                                            renderParagraph(
                                                                paragraph,
                                                                paragraphIndex
                                                            )
                                                    )}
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
                                Need Help With a Cancellation?
                            </h2>

                            <p className="mt-2 text-[11px] leading-6 text-white/75 sm:text-[12px]">
                                If you need help with a recharge, bill
                                payment or cancellation request, our
                                support team is ready to assist you.
                                Get in touch with us for further guidance.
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

                        Tranzift Cancellation Information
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
