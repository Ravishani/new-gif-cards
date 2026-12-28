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
        id: "refund-eligibility",
        title: "Refund Eligibility",
        icon: CheckCircle2,
        content: [
            "Refunds are applicable only in cases where a transaction has failed, an eligible payment has been duplicated, or a refund is otherwise approved in accordance with the applicable product or service terms.",
            "Before requesting a refund, please ensure that your transaction meets the applicable refund conditions.",
        ],
        bullets: [
            "The payment was successfully debited from your bank account, card or payment method, but the order or service was not completed.",
            "The same transaction was charged more than once due to a technical or payment processing issue.",
            "A refund has been approved by Tranzift after reviewing the transaction and supporting details.",
            "The transaction is eligible under the specific product, brand or service refund terms.",
        ],
        after: [
            "Refund eligibility may vary depending on the product, brand, service provider and payment method. Some gift cards, vouchers and digital products may be non-refundable once issued or delivered.",
        ],
    },
    {
        id: "non-refundable-transactions",
        title: "Non-Refundable Transactions",
        icon: Ban,
        content: [
            "Certain transactions are not eligible for refunds. We recommend reviewing the product and service details carefully before making a purchase.",
        ],
        bullets: [
            "Successfully delivered or activated gift cards, vouchers and digital products, where the applicable terms specify that they are non-refundable.",
            "Transactions completed using incorrect details provided by the customer.",
            "Orders or services that have already been fulfilled or redeemed.",
            "Requests arising from a change of mind after successful delivery of a non-refundable digital product.",
            "Transactions that do not meet the applicable refund conditions of the respective brand or service provider.",
            "Cases involving misuse, fraud or violation of the applicable terms and conditions.",
        ],
        after: [
            "Any exception to the above conditions will be considered only where required by applicable law or where expressly approved by Tranzift.",
        ],
    },
    {
        id: "failed-transactions",
        title: "Failed Transactions",
        icon: AlertCircle,
        content: [
            "A transaction may occasionally fail due to banking issues, payment gateway errors, network interruptions or technical problems.",
            "If the amount has been deducted from your account but the order status shows failed or unsuccessful, the transaction may require verification.",
        ],
        bullets: [
            "Please check your order history before initiating a refund request.",
            "Verify the transaction status with your bank or payment provider.",
            "Keep your payment reference number or transaction ID available.",
            "If the transaction remains unsuccessful but the amount was debited, contact our support team.",
        ],
        after: [
            "Where a failed payment is confirmed and the amount has been received by Tranzift, the eligible refund will be processed according to the applicable refund procedure.",
        ],
    },
    {
        id: "duplicate-payment",
        title: "Duplicate Payments",
        icon: Receipt,
        content: [
            "In certain circumstances, a customer may be charged more than once for the same order due to a technical issue or payment processing delay.",
            "If you believe that you have made a duplicate payment, please contact our support team with the relevant transaction details.",
        ],
        bullets: [
            "Order ID or transaction reference number.",
            "Date and approximate time of payment.",
            "Amount debited from your account.",
            "Relevant payment confirmation or transaction screenshot, if available.",
        ],
        after: [
            "After verification, any confirmed duplicate payment received by Tranzift will be considered for refund.",
        ],
    },
    {
        id: "refund-request",
        title: "How to Request a Refund",
        icon: FileText,
        content: [
            "Customers who believe that their transaction is eligible for a refund can contact the Tranzift support team to submit a refund request.",
            "To help us review your request efficiently, please provide accurate transaction information.",
        ],
        bullets: [
            "Your registered email address or contact number.",
            "Order ID or payment transaction ID.",
            "Date of the transaction.",
            "Amount paid.",
            "A brief explanation of the refund issue.",
            "Supporting payment details or documents, where required.",
        ],
        after: [
            "Our team may contact you if additional information or verification is required to review your request.",
        ],
    },
    {
        id: "refund-verification",
        title: "Refund Verification",
        icon: ShieldCheck,
        content: [
            "Every refund request is subject to verification. Tranzift may review the transaction records, payment gateway details and relevant order information before making a decision.",
            "The verification process helps us confirm the transaction status and determine whether the request meets the applicable refund conditions.",
        ],
        bullets: [
            "Verification of the original payment transaction.",
            "Review of the order and delivery status.",
            "Confirmation of any duplicate or failed payment.",
            "Review of supporting information provided by the customer.",
            "Confirmation from the relevant payment gateway or service provider, where applicable.",
        ],
        after: [
            "Submitting a refund request does not automatically guarantee approval. Refund decisions are made after reviewing the available transaction information and applicable terms.",
        ],
    },
    {
        id: "refund-processing",
        title: "Refund Processing Time",
        icon: Clock,
        content: [
            "Once a refund request has been reviewed and approved, the refund will be initiated through the applicable payment channel.",
            "The time required for the refunded amount to appear in your account may depend on your bank, card issuer, payment gateway or financial institution.",
        ],
        bullets: [
            "Refund processing begins after the request has been approved.",
            "Banking and payment provider processing times may vary.",
            "Weekends, public holidays and banking procedures may affect the final credit date.",
            "Additional verification by the payment provider may result in processing delays.",
        ],
        after: [
            "Tranzift will make reasonable efforts to initiate approved refunds promptly. However, the final credit time is subject to the processing timelines of the relevant financial institution or payment provider.",
        ],
    },
    {
        id: "refund-method",
        title: "Refund Method",
        icon: Wallet,
        content: [
            "Approved refunds are generally processed through the original payment method used for the transaction, wherever supported by the payment provider.",
        ],
        bullets: [
            "UPI payments may be refunded to the original linked account.",
            "Debit and credit card payments may be refunded to the original card account.",
            "Net banking payments may be refunded to the relevant bank account or payment source.",
            "Other payment methods will be handled according to the capabilities and procedures of the respective payment provider.",
        ],
        after: [
            "In certain cases, an alternative refund method may be considered where the original payment channel does not support the refund. Such arrangements are subject to verification and approval.",
        ],
    },
    {
        id: "refund-status",
        title: "Checking Refund Status",
        icon: CreditCard,
        content: [
            "Customers can contact our support team to enquire about the status of an approved or pending refund request.",
            "Please keep your order ID, transaction reference number and registered contact details available when contacting us.",
        ],
        bullets: [
            "Pending: The refund request is under review or verification.",
            "Approved: The refund request has been accepted for processing.",
            "Processed: The refund has been initiated through the applicable payment channel.",
            "Rejected: The request was not approved after review.",
        ],
        after: [
            "A processed refund may still take additional time to appear in your bank or payment account, depending on the payment provider.",
        ],
    },
    {
        id: "cancellation",
        title: "Order Cancellation",
        icon: RefreshCw,
        content: [
            "Cancellation requests are subject to the order status, product type and applicable service provider conditions.",
            "Customers are encouraged to contact our support team as soon as possible if they wish to request cancellation of an order.",
        ],
        bullets: [
            "Orders that have not yet been processed may be considered for cancellation.",
            "Orders that have already been fulfilled, delivered or activated may not be eligible for cancellation.",
            "Digital products and gift cards may be subject to specific cancellation restrictions.",
            "Any approved cancellation involving a payment will be handled under the applicable refund conditions.",
        ],
    },
    {
        id: "policy-changes",
        title: "Changes to This Refund Policy",
        icon: CalendarDays,
        content: [
            "Tranzift reserves the right to update or modify this Refund Policy from time to time to reflect changes in our services, business practices, payment procedures or applicable legal requirements.",
            "Any updated version will be published on this page with the revised information.",
            "Customers are encouraged to review this page periodically to stay informed about our refund terms and procedures.",
            "Changes to this Refund Policy will become effective when they are published on this page, unless otherwise specified.",
        ],
    },
    {
        id: "contact-support",
        title: "Contact Us",
        icon: Headset,
        content: [
            "If you have any questions, concerns or requests regarding this Refund Policy or a particular transaction, please contact our support team.",
            "You can reach us using the following contact details:",
        ],
        bullets: [
            "Email: support@tranzift.com",
            "Address: Plot No. 600, G/F, Metro Pillar No. 531, Near Union Bank, Mundka, New Delhi - 110041.",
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

export default function RefundPolicy() {
    const [theme, setTheme] = useState(DEFAULT_THEME);
    const [activeSection, setActiveSection] = useState(
        "refund-eligibility"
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

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const navigateToSection = (id) => {
        setActiveSection(id);
        setMobileMenuOpen(false);

        document.getElementById(id)?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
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
                            Refund Policy,
                            <span className="mt-1 block font-normal italic text-[var(--website-accent)]">
                                Clear & Transparent.
                            </span>
                        </h1>

                        <p className="mt-3 max-w-xl text-[12px] leading-6 text-white/75 sm:text-[13px]">
                            At Tranzift, we aim to make every transaction
                            reliable and transparent. Learn about our refund
                            eligibility, payment verification, processing
                            procedure and how to get assistance with your
                            refund requests.
                        </p>

                        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2.5 text-[10px] font-semibold text-white/85 sm:text-[11px]">
                            <span className="flex items-center gap-1.5">
                                <CheckCircle2
                                    size={14}
                                    className="text-[var(--website-accent)]"
                                />
                                Fair refund process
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
                                    Refund guidance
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
                        Refund Policy
                    </span>
                </div>
            </div>

            <section className="mx-auto max-w-7xl px-4 pt-7 sm:px-6 lg:px-8 lg:pt-8">
                <div className="grid gap-2.5 sm:grid-cols-3 sm:gap-3">
                    {[
                        {
                            icon: CheckCircle2,
                            title: "Refund Eligibility",
                            description:
                                "Understand when a transaction qualifies for a refund.",
                        },
                        {
                            icon: CreditCard,
                            title: "Payment Processing",
                            description:
                                "Learn about refund methods and processing.",
                        },
                        {
                            icon: Headset,
                            title: "Customer Support",
                            description:
                                "Get assistance with your refund requests.",
                        },
                    ].map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={index}
                                className="group flex items-start gap-3 rounded-xl border border-[color-mix(in_srgb,var(--website-secondary)_20%,white)] bg-[var(--website-surface)] p-3 transition duration-300 hover:-translate-y-0.5 hover:border-[var(--website-accent)] hover:shadow-sm"
                            >
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--website-secondary)_14%,var(--website-background))] text-[var(--website-secondary)] transition group-hover:bg-[var(--website-primary)] group-hover:text-white">
                                    <Icon
                                        size={17}
                                        strokeWidth={1.7}
                                    />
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
                                <Building2 size={16} />
                            </div>

                            <span className="text-[9px] font-bold uppercase tracking-[2px] text-[var(--website-secondary)]">
                                Welcome to Tranzift
                            </span>
                        </div>

                        <h2 className="font-serif text-xl font-semibold tracking-tight text-[var(--website-primary)] sm:text-2xl">
                            About Our Refund Policy
                        </h2>

                        <div className="mt-3 max-w-5xl space-y-2.5 text-[12px] leading-6 text-[var(--website-text)] opacity-75 sm:text-[13px]">
                            <p>
                                This Refund Policy explains the conditions
                                and procedures applicable to refund requests
                                for transactions made through Tranzift.
                            </p>

                            <p>
                                We understand that payment issues can
                                sometimes occur. Our aim is to review
                                eligible requests fairly and provide
                                appropriate assistance throughout the
                                refund process.
                            </p>

                            <p>
                                All refund requests are subject to
                                transaction verification, applicable
                                product conditions and the terms of
                                the relevant payment provider or service
                                provider.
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
                            Refund Information
                        </span>

                        <RefreshCw
                            size={12}
                            className="text-[var(--website-secondary)]"
                        />
                    </div>

                    <h2 className="font-serif text-xl font-semibold tracking-tight text-[var(--website-primary)] sm:text-2xl">
                        Understanding Our Refund Process
                    </h2>

                    <p className="mt-1.5 text-[11px] leading-5 opacity-60 sm:text-[12px]">
                        Everything you need to know about refund eligibility,
                        payment verification and refund procedures at Tranzift.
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
                                                Refund navigation
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setMobileMenuOpen(
                                                !mobileMenuOpen
                                            )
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
                                            {String(
                                                activeIndex + 1
                                            ).padStart(2, "0")}{" "}
                                            /{" "}
                                            {String(sections.length).padStart(
                                                2,
                                                "0"
                                            )}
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
                                                    navigateToSection(
                                                        section.id
                                                    )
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
                                                    {String(
                                                        index + 1
                                                    ).padStart(2, "0")}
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
                                            Every refund request is reviewed
                                            according to applicable terms.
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
                                    Refund Policy Details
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
                                                <Icon
                                                    size={16}
                                                    strokeWidth={1.7}
                                                />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p className="mb-0.5 text-[8px] font-bold uppercase tracking-[1.5px] text-[var(--website-secondary)]">
                                                    Section{" "}
                                                    {String(
                                                        index + 1
                                                    ).padStart(2, "0")}
                                                </p>

                                                <h3 className="font-serif text-[15px] font-semibold leading-snug tracking-tight text-[var(--website-primary)] sm:text-base">
                                                    {section.title}
                                                </h3>
                                            </div>

                                            <span className="hidden font-serif text-lg font-semibold text-[color-mix(in_srgb,var(--website-secondary)_35%,transparent)] sm:block">
                                                {String(
                                                    index + 1
                                                ).padStart(2, "0")}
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
                                Have Questions About Your Refund?
                            </h2>

                            <p className="mt-2 text-[11px] leading-6 text-white/75 sm:text-[12px]">
                                If you need help with a failed payment,
                                duplicate transaction or refund request,
                                our support team is ready to assist you.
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

                        Tranzift Refund Information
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