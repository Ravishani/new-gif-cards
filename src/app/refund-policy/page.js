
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
    CircleCheck,
    FileText,
    Smartphone,
    Banknote,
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
            "At Tranzift, we aim to provide a smooth and reliable payment experience. Refund requests are reviewed based on the nature of the transaction, payment status and applicable service provider policies.",
            "A refund may be considered in the following circumstances:",
        ],
        bullets: [
            "Payment was successfully deducted, but the requested service was not delivered.",
            "An amount was charged incorrectly due to a verified technical or payment error.",
            "A transaction failed, but the amount was deducted from the customer's account.",
            "A duplicate payment was made for the same transaction.",
            "The relevant service provider confirms that the transaction is eligible for a refund.",
        ],
    },
    {
        id: "non-refundable-transactions",
        title: "Non-Refundable Transactions",
        icon: Ban,
        content: [
            "Certain transactions may not qualify for a refund once they have been successfully processed. Refund eligibility depends on the type of service and the policies of the respective service provider.",
        ],
        bullets: [
            "Successfully completed mobile recharges and bill payments.",
            "Transactions where the service has already been delivered or consumed.",
            "Incorrect mobile numbers, account numbers or other details entered by the customer.",
            "Transactions completed using valid customer authorization.",
            "Requests that do not meet the applicable refund eligibility conditions.",
        ],
    },
    {
        id: "failed-transactions",
        title: "Failed and Pending Transactions",
        icon: RefreshCw,
        content: [
            "If your payment has been deducted but the transaction status is showing as failed or pending, please allow some time for the payment gateway or service provider to update the transaction status.",
            "In case the transaction remains unsuccessful after verification, the eligible amount will be processed for a refund according to the applicable payment provider's settlement process.",
        ],
        bullets: [
            "Check your transaction status before submitting a refund request.",
            "Keep your transaction ID and payment reference number available.",
            "Avoid making repeated payments for the same pending transaction.",
            "Contact our support team if the amount is not credited within the applicable processing period.",
        ],
    },
    {
        id: "duplicate-payment",
        title: "Duplicate Payments",
        icon: Receipt,
        content: [
            "If you have accidentally made more than one payment for the same service or transaction, please contact our support team with the details of both transactions.",
            "Our team will verify the duplicate payment and coordinate with the relevant payment provider or service provider wherever necessary.",
        ],
        bullets: [
            "Provide the transaction IDs for all duplicate payments.",
            "Attach relevant payment confirmation or bank statement details.",
            "Only verified duplicate payments will be considered for a refund.",
        ],
    },
    {
        id: "refund-request",
        title: "How to Request a Refund",
        icon: FileText,
        content: [
            "To request a refund, please contact our customer support team using the official email address provided below.",
            "For faster assistance, include all relevant transaction information in your request. Our team will review the details and communicate the status of your request.",
        ],
        bullets: [
            "Your registered name and email address.",
            "Transaction ID or payment reference number.",
            "Transaction date and payment amount.",
            "Details of the issue or reason for requesting a refund.",
            "Relevant payment confirmation or supporting documents, if available.",
        ],
    },
    {
        id: "refund-verification",
        title: "Refund Verification and Approval",
        icon: ShieldCheck,
        content: [
            "Every refund request is subject to verification. Our team may check the transaction records and coordinate with the payment gateway, bank or relevant service provider before making a decision.",
            "Submitting a refund request does not automatically guarantee approval. Refunds will only be initiated after the request has been reviewed and found eligible under this policy.",
        ],
        bullets: [
            "Transaction and payment verification.",
            "Confirmation of service delivery or transaction status.",
            "Review of the reason and supporting information.",
            "Approval based on applicable payment and service provider policies.",
        ],
    },
    {
        id: "refund-processing",
        title: "Refund Processing Time",
        icon: Clock,
        content: [
            "Once a refund request is approved, the refund will be initiated through the original payment method wherever supported.",
            "The time required for the amount to reflect in your account depends on the payment gateway, bank or financial institution involved.",
            "Although we make reasonable efforts to process approved refunds promptly, Tranzift cannot guarantee an exact credit date because the final settlement is handled by the relevant payment provider or bank.",
        ],
        bullets: [
            "UPI payments: Credit time depends on the UPI provider and bank.",
            "Debit and credit cards: Processing time depends on the issuing bank.",
            "Net banking: Processing time depends on the bank and payment gateway.",
            "Other payment methods: Processing is subject to the respective payment provider.",
        ],
    },
    {
        id: "refund-method",
        title: "Mode of Refund",
        icon: Wallet,
        content: [
            "Approved refunds will generally be processed through the original payment method used for the transaction.",
            "Customers may be required to provide additional information if requested by the payment gateway or bank for completing the refund process.",
        ],
        bullets: [
            "Refunds are generally returned to the original payment source.",
            "Refunds cannot be redirected to an unrelated payment account without appropriate verification.",
            "The actual credit date is determined by the payment provider or bank.",
        ],
    },
    {
        id: "refund-status",
        title: "Checking Your Refund Status",
        icon: CalendarDays,
        content: [
            "You can contact our support team to check the status of your refund request. Please mention your transaction ID or refund reference number so that we can identify the transaction.",
            "If a refund has already been initiated but is not reflected in your account, you may also contact your bank or payment provider with the refund reference details.",
        ],
    },
    {
        id: "cancellation",
        title: "Cancellation Policy",
        icon: AlertCircle,
        content: [
            "Cancellation requests may be considered only where the transaction has not been completed or the service has not yet been delivered, subject to the applicable service provider and payment gateway policies.",
            "Once a recharge, bill payment or other digital service has been successfully processed, cancellation may not be possible.",
        ],
        bullets: [
            "Cancellation requests must be submitted as soon as possible.",
            "A completed transaction may not be eligible for cancellation.",
            "Any eligible refund will be processed according to this Refund Policy.",
        ],
    },
    {
        id: "policy-changes",
        title: "Changes to This Refund Policy",
        icon: FileCheck,
        content: [
            "Tranzift reserves the right to update or modify this Refund Policy from time to time to reflect changes in our services, payment procedures, operational requirements or applicable regulations.",
            "Any updated policy will be published on this page. We encourage customers to review this page periodically to stay informed about our refund terms.",
            "Changes will become effective from the date they are published on this website.",
        ],
    },
    {
        id: "contact-support",
        title: "Contact Us",
        icon: Headset,
        content: [
            "If you have any questions, concerns or complaints regarding refunds, failed transactions or payment issues, please contact our customer support team.",
            "Please provide your transaction details when contacting us so that we can assist you more efficiently.",
        ],
        bullets: [
            "Email: support@tranzift.com",
            "Company: Aashiya Technologies Private Limited.",
            "Address: Plot No. 600, G/F, Metro Pillar No. 531, Near Union Bank, Mundka, New Delhi - 110041.",
            "Website: https://tranzift.com/",
        ],
    },
];

const fullWidthSections = [
    "refund-eligibility",
    "non-refundable-transactions",
    "failed-transactions",
    "duplicate-payment",
    "refund-request",
    "refund-verification",
    "refund-processing",
    "refund-method",
    "refund-status",
    "cancellation",
    "contact-support",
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

            const updatedTheme = {
                primaryColor: settings.primaryColor || DEFAULT_THEME.primaryColor,
                secondaryColor: settings.secondaryColor || DEFAULT_THEME.secondaryColor,
                accentColor: settings.accentColor || DEFAULT_THEME.accentColor,
                backgroundColor: settings.backgroundColor || DEFAULT_THEME.backgroundColor,
                surfaceColor: settings.surfaceColor || DEFAULT_THEME.surfaceColor,
                textColor: settings.textColor || DEFAULT_THEME.textColor,
            };

            setTheme(updatedTheme);

            const root = document.documentElement;

            root.style.setProperty("--website-primary", updatedTheme.primaryColor);
            root.style.setProperty("--website-secondary", updatedTheme.secondaryColor);
            root.style.setProperty("--website-accent", updatedTheme.accentColor);
            root.style.setProperty("--website-background", updatedTheme.backgroundColor);
            root.style.setProperty("--website-surface", updatedTheme.surfaceColor);
            root.style.setProperty("--website-text", updatedTheme.textColor);
        } catch (error) {
            console.error("Website colors loading error:", error);
        }
    };

    useEffect(() => {
        loadWebsiteColors();

        const handleWebsiteColorsUpdated = () => {
            loadWebsiteColors();
        };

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
                        className="font-semibold text-[var(--website-primary)] underline decoration-[var(--website-secondary)] underline-offset-4"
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
            className="min-h-screen bg-[var(--website-background)] text-[var(--website-text)]"
            style={{
                "--website-primary": theme.primaryColor,
                "--website-secondary": theme.secondaryColor,
                "--website-accent": theme.accentColor,
                "--website-background": theme.backgroundColor,
                "--website-surface": theme.surfaceColor,
                "--website-text": theme.textColor,
            }}
        >
            {/* Hero */}
            <section className="relative isolate overflow-hidden bg-[var(--website-primary)] text-white">
                <div className="pointer-events-none absolute -right-24 -top-36 h-96 w-96 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -bottom-52 right-1/3 h-[28rem] w-[28rem] rounded-full border border-white/10" />
                <div className="pointer-events-none absolute left-1/3 top-0 h-72 w-72 rounded-full bg-white/5 blur-3xl" />

                <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[1.2fr_0.8fr] lg:px-8 lg:py-20">
                    <div>
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2">
                            <RefreshCw size={15} className="text-[var(--website-accent)]" />
                            <span className="text-[10px] font-bold uppercase tracking-[2px] text-white/90">
                                Customer Support Center
                            </span>
                        </div>

                        <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                            Refund{" "}
                            <span className="text-[var(--website-accent)]">
                                Policy
                            </span>
                        </h1>

                        <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
                            At Tranzift, we value your trust. Understand our
                            refund eligibility, cancellation conditions and
                            refund processing procedures for transactions
                            made through our platform.
                        </p>

                        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-white/85">
                            <span className="flex items-center gap-2">
                                <CheckCircle2 size={16} className="text-[var(--website-accent)]" />
                                Transparent process
                            </span>
                            <span className="flex items-center gap-2">
                                <ShieldCheck size={16} className="text-[var(--website-accent)]" />
                                Secure payments
                            </span>
                            <span className="flex items-center gap-2">
                                <Clock size={16} className="text-[var(--website-accent)]" />
                                Refund assistance
                            </span>
                        </div>
                    </div>

                    <div className="relative mx-auto flex w-full max-w-sm items-center justify-center lg:justify-end">
                        <div className="absolute h-64 w-64 rounded-full bg-white/10 blur-3xl" />

                        <div className="relative w-full rounded-3xl border border-white/15 bg-white/10 p-7 shadow-2xl backdrop-blur-sm">
                            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl border border-white/20 bg-white/10 text-[var(--website-accent)]">
                                <RefreshCw size={48} strokeWidth={1.4} />
                            </div>

                            <div className="mt-6 text-center">
                                <p className="text-lg font-bold text-white">
                                    Your Payment Matters
                                </p>
                                <p className="mt-2 text-xs leading-6 text-white/70">
                                    Clear information about refund requests,
                                    payment verification and processing.
                                </p>
                            </div>

                            <div className="mt-6 grid grid-cols-2 gap-3">
                                <div className="rounded-xl border border-white/10 bg-white/10 p-3 text-center">
                                    <p className="text-2xl font-extrabold text-[var(--website-accent)]">
                                        {String(sections.length).padStart(2, "0")}
                                    </p>
                                    <p className="mt-1 text-[9px] font-semibold uppercase tracking-wider text-white/70">
                                        Policy sections
                                    </p>
                                </div>

                                <div className="rounded-xl border border-white/10 bg-white/10 p-3 text-center">
                                    <CreditCard className="mx-auto text-[var(--website-accent)]" size={23} />
                                    <p className="mt-1 text-[9px] font-semibold uppercase tracking-wider text-white/70">
                                        Payment support
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Breadcrumb */}
            <div className="border-b border-[color-mix(in_srgb,var(--website-text)_12%,transparent)] bg-[var(--website-surface)]">
                <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3.5 text-[11px] sm:px-6 lg:px-8">
                    <Link
                        href="/"
                        className="font-medium opacity-60 transition hover:text-[var(--website-primary)] hover:opacity-100"
                    >
                        Home
                    </Link>

                    <ChevronRight size={13} className="opacity-40" />

                    <span className="font-semibold text-[var(--website-primary)]">
                        Refund Policy
                    </span>
                </div>
            </div>

            {/* Quick Information */}
            <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="flex items-center gap-3 rounded-xl border border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] bg-[var(--website-surface)] p-4 shadow-sm">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--website-secondary)_15%,var(--website-background))] text-[var(--website-secondary)]">
                            <Receipt size={21} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-[var(--website-primary)]">
                                Refund Requests
                            </p>
                            <p className="mt-1 text-[10px] opacity-60">
                                How to request a refund
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-xl border border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] bg-[var(--website-surface)] p-4 shadow-sm">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--website-secondary)_15%,var(--website-background))] text-[var(--website-secondary)]">
                            <Wallet size={21} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-[var(--website-primary)]">
                                Payment Refunds
                            </p>
                            <p className="mt-1 text-[10px] opacity-60">
                                Refund processing details
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-xl border border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] bg-[var(--website-surface)] p-4 shadow-sm">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--website-secondary)_15%,var(--website-background))] text-[var(--website-secondary)]">
                            <Headset size={21} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-[var(--website-primary)]">
                                Customer Support
                            </p>
                            <p className="mt-1 text-[10px] opacity-60">
                                Assistance with transactions
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Introduction */}
            <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--website-secondary)_25%,transparent)] bg-[var(--website-surface)] p-5 shadow-sm sm:p-8">
                    <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-[color-mix(in_srgb,var(--website-secondary)_10%,transparent)] blur-3xl" />

                    <div className="relative">
                        <div className="mb-4 flex items-center gap-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--website-secondary)_15%,var(--website-background))] text-[var(--website-secondary)]">
                                <Building2 size={18} />
                            </div>

                            <span className="text-[10px] font-bold uppercase tracking-[2px] text-[var(--website-secondary)]">
                                Welcome to Tranzift
                            </span>
                        </div>

                        <h2 className="text-2xl font-extrabold tracking-tight text-[var(--website-primary)] sm:text-3xl">
                            About Our Refund Policy
                        </h2>

                        <div className="mt-5 max-w-5xl space-y-4 text-[12px] leading-7 opacity-75 sm:text-[13px]">
                            <p>
                                This Refund Policy explains the terms and
                                conditions applicable to refund requests for
                                transactions made through the Tranzift
                                website and services.
                            </p>

                            <p>
                                We aim to provide a transparent process for
                                handling failed payments, duplicate
                                transactions and eligible refund requests.
                            </p>

                            <p>
                                By using our services, you acknowledge that
                                refund requests are subject to transaction
                                verification and applicable payment gateway
                                and service provider policies.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Refund Sections */}
            <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
                <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[2px] text-[var(--website-secondary)]">
                            <ShieldCheck size={15} />
                            Refund Information
                        </div>

                        <h2 className="text-2xl font-extrabold tracking-tight text-[var(--website-primary)] sm:text-3xl">
                            Refund Terms & Conditions
                        </h2>

                        <p className="mt-2 text-xs opacity-60">
                            Everything you need to know about refunds and payment requests.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 self-start rounded-full border border-[color-mix(in_srgb,var(--website-secondary)_25%,transparent)] bg-[color-mix(in_srgb,var(--website-secondary)_10%,var(--website-surface))] px-3 py-2 text-[10px] font-semibold text-[var(--website-primary)] sm:self-auto">
                        <FileCheck size={14} className="text-[var(--website-secondary)]" />
                        {sections.length} Sections Included
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {sections.map((section, index) => {
                        const Icon = section.icon;
                        const isFullWidth = fullWidthSections.includes(section.id);

                        return (
                            <article
                                id={section.id}
                                key={section.id}
                                className={`group scroll-mt-24 overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] bg-[var(--website-surface)] shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--website-secondary)_45%,transparent)] hover:shadow-md ${
                                    isFullWidth ? "md:col-span-2" : ""
                                }`}
                            >
                                <div className="h-1 w-full bg-[linear-gradient(90deg,var(--website-primary),var(--website-secondary),var(--website-accent))]" />

                                <div className="p-5 sm:p-6">
                                    <div className="mb-4 flex items-center gap-3">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--website-secondary)_14%,var(--website-background))] text-[var(--website-secondary)] transition group-hover:bg-[var(--website-primary)] group-hover:text-white">
                                            <Icon size={20} />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="mb-1 text-[9px] font-bold uppercase tracking-[1.5px] text-[var(--website-secondary)]">
                                                Section {String(index + 1).padStart(2, "0")}
                                            </p>

                                            <h3 className="text-sm font-bold leading-snug text-[var(--website-primary)] sm:text-base">
                                                {section.title}
                                            </h3>

                                            <p className="mt-1 text-[10px] opacity-50">
                                                {section.subtitle}
                                            </p>
                                        </div>

                                        <span className="hidden text-2xl font-extrabold text-[color-mix(in_srgb,var(--website-secondary)_20%,transparent)] sm:block">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>
                                    </div>

                                    <div
                                        className={`space-y-3 text-[11px] leading-7 opacity-75 sm:text-xs ${
                                            isFullWidth ? "md:columns-2 md:gap-8" : ""
                                        }`}
                                    >
                                        {section.content?.map((paragraph, paragraphIndex) =>
                                            renderParagraph(paragraph, paragraphIndex)
                                        )}
                                    </div>

                                    {section.bullets && (
                                        <ul className={`mt-4 grid grid-cols-1 gap-2.5 ${
                                            isFullWidth ? "sm:grid-cols-2" : ""
                                        }`}>
                                            {section.bullets.map((item, bulletIndex) => (
                                                <li
                                                    key={bulletIndex}
                                                    className="flex items-start gap-2.5 rounded-lg bg-[var(--website-background)] p-3 text-[11px] leading-5"
                                                >
                                                    <CheckCircle2
                                                        size={15}
                                                        className="mt-0.5 shrink-0 text-[var(--website-secondary)]"
                                                    />
                                                    <span className="opacity-80">
                                                        {item}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}

                                    {section.after && (
                                        <div className="mt-4 space-y-3 border-t border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] pt-4 text-[11px] leading-7 opacity-75 sm:text-xs">
                                            {section.after.map((paragraph, paragraphIndex) =>
                                                renderParagraph(paragraph, paragraphIndex)
                                            )}
                                        </div>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>

            {/* Contact CTA */}
            <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-2xl bg-[linear-gradient(115deg,var(--website-primary),var(--website-secondary))] p-6 text-white shadow-lg sm:p-9">
                    <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-white/10" />
                    <div className="pointer-events-none absolute -bottom-28 right-1/3 h-64 w-64 rounded-full border border-white/10" />

                    <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                        <div className="max-w-xl">
                            <div className="mb-3 flex items-center gap-2 text-[var(--website-accent)]">
                                <MessageCircle size={19} />
                                <span className="text-[10px] font-bold uppercase tracking-[2px]">
                                    Need Assistance?
                                </span>
                            </div>

                            <h2 className="text-2xl font-extrabold sm:text-3xl">
                                Need Help With a Refund?
                            </h2>

                            <p className="mt-3 text-xs leading-6 text-white/75 sm:text-sm">
                                Facing an issue with a payment, failed
                                transaction or refund request? Our support
                                team is ready to help you.
                            </p>

                            <a
                                href="mailto:support@tranzift.com"
                                className="mt-3 inline-block text-xs font-semibold text-[var(--website-accent)] underline underline-offset-4"
                            >
                                support@tranzift.com
                            </a>
                        </div>

                        <Link
                            href="/contact"
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--website-accent)] px-6 py-3.5 text-xs font-bold text-[var(--website-primary)] shadow-sm transition hover:brightness-110"
                        >
                            Contact Support
                            <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer Note */}
            <div className="border-t border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] bg-[var(--website-surface)]">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
                    <div className="flex items-center gap-2 text-[10px] opacity-60">
                        <BadgeCheck size={14} className="text-[var(--website-secondary)]" />
                        Tranzift Refund Information
                    </div>

                    <p className="text-[10px] opacity-50">
                        © {new Date().getFullYear()} Aashiya Technologies Private Limited. All rights reserved.
                    </p>
                </div>
            </div>
        </main>
    );
}
