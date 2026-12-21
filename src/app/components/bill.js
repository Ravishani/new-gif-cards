"use client";

import React, { useMemo, useState } from "react";
import {
    Smartphone, Tv, Zap, Droplets, Flame, Wifi, Phone, Car,
    Cable, Landmark, ShieldCheck, Building2, ArrowRight,
    ArrowLeft, Search, Clock3, CheckCircle2, CircleHelp,
    Headphones, CreditCard, Receipt, BadgeCheck, Sparkles,
    LockKeyhole, Wallet, X, CircleCheck, IndianRupee,
    RotateCcw, ArrowUpRight, RefreshCw, SearchX, Fingerprint
} from "lucide-react";

const services = [
    { id: "mobile", name: "Mobile Recharge", desc: "Prepaid & Postpaid", category: "recharge", icon: Smartphone, field: "Mobile Number", placeholder: "Enter 10 digit mobile number", max: 10 },
    { id: "dth", name: "DTH Recharge", desc: "TV & Entertainment", category: "recharge", icon: Tv, field: "Subscriber ID", placeholder: "Enter subscriber ID", max: 30 },
    { id: "electricity", name: "Electricity", desc: "Pay your electricity bill", category: "utilities", icon: Zap, field: "Consumer Number", placeholder: "Enter consumer number", max: 30 },
    { id: "water", name: "Water Bill", desc: "Water utility payments", category: "utilities", icon: Droplets, field: "Consumer Number", placeholder: "Enter water consumer number", max: 30 },
    { id: "gas", name: "Gas Bill", desc: "Piped gas & LPG", category: "utilities", icon: Flame, field: "Consumer Number", placeholder: "Enter gas consumer number", max: 30 },
    { id: "broadband", name: "Broadband", desc: "Internet & WiFi bills", category: "utilities", icon: Wifi, field: "Customer ID", placeholder: "Enter customer ID", max: 30 },
    { id: "landline", name: "Landline", desc: "Telephone bill payments", category: "utilities", icon: Phone, field: "Landline Number", placeholder: "Enter landline number", max: 30 },
    { id: "fastag", name: "FASTag", desc: "Instant toll recharge", category: "other", icon: Car, field: "Vehicle Number", placeholder: "Enter vehicle registration number", max: 20 },
    { id: "cable", name: "Cable TV", desc: "Cable television bills", category: "other", icon: Cable, field: "Subscriber ID", placeholder: "Enter subscriber ID", max: 30 },
    { id: "loan", name: "Loan Repayment", desc: "Pay your loan EMI", category: "other", icon: Landmark, field: "Loan Account Number", placeholder: "Enter loan account number", max: 30 },
    { id: "insurance", name: "Insurance", desc: "Insurance premium", category: "other", icon: ShieldCheck, field: "Policy Number", placeholder: "Enter policy number", max: 30 },
    { id: "education", name: "Education Fees", desc: "School & college fees", category: "other", icon: Building2, field: "Student / Application ID", placeholder: "Enter student or application ID", max: 30 }
];

const tabs = [
    { id: "all", label: "All Services" },
    { id: "recharge", label: "Recharge" },
    { id: "utilities", label: "Utilities" },
    { id: "other", label: "Other Bills" }
];

const operators = [
    "Airtel", "Jio", "Vi", "BSNL", "Tata Play",
    "Dish TV", "Sun Direct", "Videocon D2H", "Other"
];

const circles = [
    "Delhi NCR", "Mumbai", "Maharashtra", "Kolkata",
    "Punjab", "Rajasthan", "Haryana", "Uttar Pradesh",
    "Gujarat", "Karnataka", "Tamil Nadu", "Kerala", "Other"
];

const amounts = [99, 149, 199, 299, 399, 499];

const inputClass = `
    w-full rounded-xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_28%,transparent)]
    bg-[var(--website-background,#F8F5EF)]
    px-4 py-3 text-xs font-semibold text-[var(--website-text,#35151D)]
    outline-none transition placeholder:font-normal
    placeholder:text-[color-mix(in_srgb,var(--website-text,#35151D)_40%,transparent)]
    focus:border-[var(--website-primary,#51232D)]
    focus:bg-[var(--website-surface,#FFFFFF)]
    focus:ring-4 focus:ring-[color-mix(in_srgb,var(--website-primary,#51232D)_9%,transparent)]
`;

const primaryButton = `
    inline-flex items-center justify-center gap-2 rounded-xl
    bg-[var(--website-primary,#51232D)] px-5 py-3
    text-[11px] font-bold text-white
    shadow-[0_5px_16px_color-mix(in_srgb,var(--website-primary,#51232D)_18%,transparent)]
    transition hover:-translate-y-0.5 hover:brightness-110
    disabled:cursor-not-allowed disabled:opacity-40
`;

const softIcon = `
    flex h-10 w-10 shrink-0 items-center justify-center rounded-xl
    border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_20%,transparent)]
    bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_15%,var(--website-background,#F8F5EF))]
    text-[var(--website-primary,#51232D)]
`;

function SectionHeading({ eyebrow, title, description }) {
    return (
        <div>
            <div className="mb-2 flex items-center gap-2">
                <span className="h-px w-7 bg-[var(--website-secondary,#B89559)]" />
                <span className="text-[9px] font-extrabold uppercase tracking-[2px] text-[var(--website-secondary,#B89559)]">
                    {eyebrow}
                </span>
            </div>

            <h2 className="text-xl font-extrabold leading-tight tracking-tight text-[var(--website-primary,#51232D)] sm:text-2xl">
                {title}
            </h2>

            {description && (
                <p className="mt-2 text-[10px] leading-5 text-[color-mix(in_srgb,var(--website-text,#35151D)_58%,transparent)]">
                    {description}
                </p>
            )}
        </div>
    );
}

function ServiceCard({ service, onClick, featured = false }) {
    const Icon = service.icon || Receipt;

    return (
        <button
            type="button"
            onClick={() => onClick(service)}
            className={`group flex min-h-[82px] w-full min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition-all duration-300 hover:-translate-y-0.5 ${
                featured
                    ? "border-[var(--website-primary,#51232D)] bg-[var(--website-primary,#51232D)] text-white shadow-[0_10px_25px_color-mix(in_srgb,var(--website-primary,#51232D)_18%,transparent)]"
                    : "border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] bg-[var(--website-surface,#FFFFFF)] text-[var(--website-text,#35151D)] shadow-[0_4px_14px_color-mix(in_srgb,var(--website-primary,#51232D)_5%,transparent)] hover:border-[var(--website-secondary,#B89559)] hover:bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_7%,var(--website-surface,#FFFFFF))]"
            }`}
        >
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-all ${
                featured
                    ? "border border-[var(--website-accent,#DCC18F)]/20 bg-[var(--website-accent,#DCC18F)]/15 text-[var(--website-accent,#DCC18F)]"
                    : "border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_18%,transparent)] bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_15%,var(--website-background,#F8F5EF))] text-[var(--website-primary,#51232D)] group-hover:border-[var(--website-primary,#51232D)] group-hover:bg-[var(--website-primary,#51232D)] group-hover:text-[var(--website-accent,#DCC18F)]"
            }`}>
                <Icon size={19} strokeWidth={1.8} />
            </span>

            <span className="min-w-0 flex-1">
                <span className={`block truncate text-[10px] font-extrabold sm:text-[11px] ${
                    featured ? "text-white" : "text-[var(--website-primary,#51232D)]"
                }`}>
                    {service.name}
                </span>

                <span className={`mt-1 block truncate text-[9px] ${
                    featured
                        ? "text-white/65"
                        : "text-[color-mix(in_srgb,var(--website-text,#35151D)_58%,transparent)]"
                }`}>
                    {service.desc}
                </span>

                <span className={`mt-1.5 inline-flex items-center gap-1 text-[8px] font-bold ${
                    featured
                        ? "text-[var(--website-accent,#DCC18F)]"
                        : "text-[var(--website-secondary,#B89559)]"
                }`}>
                    Continue <ArrowUpRight size={10} />
                </span>
            </span>
        </button>
    );
}

function Field({ label, children }) {
    return (
        <div className="min-w-0">
            <label className="mb-2 block text-[10px] font-bold text-[var(--website-primary,#51232D)]">
                {label}
                <span className="ml-1 text-[var(--website-secondary,#B89559)]">*</span>
            </label>
            {children}
        </div>
    );
}

function TrustItem({ icon: Icon, title, description }) {
    return (
        <div className="flex min-w-0 items-start gap-3">
            <span className={softIcon}>
                <Icon size={17} strokeWidth={1.8} />
            </span>

            <span className="min-w-0">
                <span className="block text-[10px] font-extrabold text-[var(--website-primary,#51232D)]">
                    {title}
                </span>
                <span className="mt-1 block text-[9px] leading-4 text-[color-mix(in_srgb,var(--website-text,#35151D)_58%,transparent)]">
                    {description}
                </span>
            </span>
        </div>
    );
}

export default function Bill() {
    const [activeTab, setActiveTab] = useState("all");
    const [search, setSearch] = useState("");
    const [selectedService, setSelectedService] = useState(null);

    const [number, setNumber] = useState("");
    const [quickNumber, setQuickNumber] = useState("");
    const [operator, setOperator] = useState("");
    const [circle, setCircle] = useState("");
    const [amount, setAmount] = useState("");

    const [error, setError] = useState("");
    const [verified, setVerified] = useState(false);

    const filteredServices = useMemo(() => {
        const query = search.trim().toLowerCase();

        return services.filter((service) => {
            const categoryMatch =
                activeTab === "all" || service.category === activeTab;

            const searchMatch =
                !query ||
                service.name.toLowerCase().includes(query) ||
                service.desc.toLowerCase().includes(query) ||
                service.category.toLowerCase().includes(query);

            return categoryMatch && searchMatch;
        });
    }, [activeTab, search]);

    const selectService = (service, initialNumber = "") => {
        if (!service?.id) return;

        setSelectedService(service);
        setNumber(initialNumber);
        setOperator("");
        setCircle("");
        setAmount("");
        setError("");
        setVerified(false);

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const resetForm = () => {
        setSelectedService(null);
        setNumber("");
        setOperator("");
        setCircle("");
        setAmount("");
        setError("");
        setVerified(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError("");

        if (!selectedService) {
            setError("Please select a payment service first.");
            return;
        }

        if (!number.trim()) {
            setError(`Please enter your ${selectedService.field.toLowerCase()}.`);
            return;
        }

        if (
            selectedService.id === "mobile" &&
            !/^[6-9]\d{9}$/.test(number)
        ) {
            setError("Please enter a valid 10 digit mobile number.");
            return;
        }

        if (!operator) {
            setError("Please select your service provider.");
            return;
        }

        if (selectedService.id === "mobile" && !circle) {
            setError("Please select your telecom circle.");
            return;
        }

        if (
            !amount ||
            !Number.isFinite(Number(amount)) ||
            Number(amount) < 1 ||
            Number(amount) > 100000
        ) {
            setError("Please enter an amount between ₹1 and ₹1,00,000.");
            return;
        }

        setVerified(true);
    };

    const SelectedIcon = selectedService?.icon || Receipt;

    return (
        <main className="relative isolate min-h-screen overflow-hidden bg-[var(--website-background,#F8F5EF)] px-3 py-6 text-[var(--website-text,#35151D)] transition-colors duration-300 sm:px-6 sm:py-8 lg:px-8">

            <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,color-mix(in_srgb,var(--website-secondary,#B89559)_17%,transparent),transparent_48%),radial-gradient(ellipse_at_bottom_right,color-mix(in_srgb,var(--website-primary,#51232D)_9%,transparent),transparent_48%)]" />

            <div className="pointer-events-none absolute -left-32 top-[30%] -z-10 h-80 w-80 rounded-full bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_15%,transparent)] blur-[110px]" />

            <div className="pointer-events-none absolute -right-32 bottom-[10%] -z-10 h-96 w-96 rounded-full bg-[color-mix(in_srgb,var(--website-primary,#51232D)_10%,transparent)] blur-[120px]" />

            <div className="relative z-10 mx-auto max-w-7xl">

                {!selectedService ? (
                    <>
                        <section className="relative isolate overflow-hidden rounded-[22px] border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_30%,transparent)] bg-[var(--website-primary,#51232D)] shadow-[0_16px_40px_color-mix(in_srgb,var(--website-primary,#51232D)_16%,transparent)]">

                            <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_85%_10%,color-mix(in_srgb,var(--website-secondary,#B89559)_30%,transparent),transparent_45%),linear-gradient(125deg,var(--website-primary,#51232D),color-mix(in_srgb,var(--website-primary,#51232D)_82%,var(--website-secondary,#B89559)))]" />

                            <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-white/10" />
                            <div className="pointer-events-none absolute -right-8 -top-16 h-44 w-44 rounded-full border border-[var(--website-accent,#DCC18F)]/15" />

                            <div className="relative grid items-center gap-6 px-5 py-6 sm:px-7 sm:py-7 lg:grid-cols-[1fr_340px] lg:gap-10 lg:px-10">

                                <div className="relative z-10">
                                    <div className="inline-flex items-center gap-2 rounded-full border border-[var(--website-accent,#DCC18F)]/25 bg-white/[0.07] px-3 py-1.5">
                                        <Sparkles size={12} className="text-[var(--website-accent,#DCC18F)]" />
                                        <span className="text-[8px] font-bold uppercase tracking-[1.7px] text-[var(--website-accent,#DCC18F)]">
                                            Tranzift Payment Centre
                                        </span>
                                    </div>

                                    <h1 className="mt-4 max-w-[520px] text-[28px] font-extrabold leading-[1.15] tracking-[-1px] text-white sm:text-[36px] lg:text-[42px]">
                                        All your payments.
                                        <span className="block text-[var(--website-accent,#DCC18F)]">
                                            One simple place.
                                        </span>
                                    </h1>

                                    <p className="mt-3 max-w-[440px] text-[10px] leading-6 text-white/65 sm:text-[11px]">
                                        Recharge your mobile, pay utility bills and manage everyday payments with ease.
                                    </p>

                                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5">
                                        {[
                                            [ShieldCheck, "Secure experience"],
                                            [Clock3, "Quick process"],
                                            [BadgeCheck, "Simple payments"]
                                        ].map(([Icon, label]) => (
                                            <div key={label} className="flex items-center gap-1.5 text-[9px] font-medium text-white/75">
                                                <Icon size={13} className="text-[var(--website-accent,#DCC18F)]" />
                                                {label}
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-5 hidden max-w-[360px] grid-cols-3 gap-2 sm:grid">
                                        {[
                                            { icon: Smartphone, label: "Mobile" },
                                            { icon: Zap, label: "Utilities" },
                                            { icon: Tv, label: "Entertainment" }
                                        ].map(({ icon: Icon, label }) => (
                                            <div key={label} className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2.5">
                                                <Icon size={14} className="text-[var(--website-accent,#DCC18F)]" />
                                                <span className="text-[8px] font-semibold text-white/75">{label}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="relative">
                                    <div className="relative rounded-xl border border-white/15 bg-white/[0.10] p-4 shadow-[0_14px_35px_rgba(0,0,0,0.14)] backdrop-blur-xl sm:p-5">

                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-[8px] font-bold uppercase tracking-[1.7px] text-[var(--website-accent,#DCC18F)]">
                                                    Get started
                                                </p>
                                                <h2 className="mt-1.5 text-base font-extrabold text-white">
                                                    Mobile Recharge
                                                </h2>
                                                <p className="mt-1 text-[9px] text-white/55">
                                                    Enter your number to continue
                                                </p>
                                            </div>

                                            <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--website-accent,#DCC18F)]/25 bg-[var(--website-accent,#DCC18F)]/15 text-[var(--website-accent,#DCC18F)]">
                                                <Smartphone size={19} />
                                            </span>
                                        </div>

                                        <form
                                            className="mt-4"
                                            onSubmit={(e) => {
                                                e.preventDefault();

                                                if (!/^[6-9]\d{9}$/.test(quickNumber)) return;

                                                selectService(
                                                    services.find((s) => s.id === "mobile"),
                                                    quickNumber
                                                );
                                            }}
                                        >
                                            <label className="mb-2 block text-[9px] font-semibold text-white/80">
                                                Your mobile number
                                            </label>

                                            <div className="flex overflow-hidden rounded-lg border border-white/25 bg-[var(--website-surface,#FFFFFF)] transition focus-within:border-[var(--website-accent,#DCC18F)] focus-within:ring-2 focus-within:ring-[var(--website-accent,#DCC18F)]/20">
                                                <span className="flex items-center border-r border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] px-3 text-[11px] font-bold text-[var(--website-primary,#51232D)]">
                                                    +91
                                                </span>

                                                <input
                                                    type="tel"
                                                    inputMode="numeric"
                                                    autoComplete="tel-national"
                                                    value={quickNumber}
                                                    onChange={(e) =>
                                                        setQuickNumber(e.target.value.replace(/\D/g, "").slice(0, 10))
                                                    }
                                                    maxLength={10}
                                                    placeholder="Enter 10 digit number"
                                                    aria-label="Mobile number"
                                                    className="min-w-0 flex-1 bg-transparent px-3 py-3 text-[10px] font-semibold text-[var(--website-text,#35151D)] outline-none placeholder:text-[color-mix(in_srgb,var(--website-text,#35151D)_40%,transparent)]"
                                                />

                                                {quickNumber.length === 10 && (
                                                    <span className="flex items-center pr-3 text-[var(--website-secondary,#B89559)]">
                                                        <CircleCheck size={15} />
                                                    </span>
                                                )}
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={!/^[6-9]\d{9}$/.test(quickNumber)}
                                                className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--website-accent,#DCC18F)] py-3 text-[9px] font-extrabold text-[var(--website-primary,#51232D)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                Continue to Recharge
                                                <ArrowRight size={13} />
                                            </button>
                                        </form>

                                        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                                            <span className="flex items-center gap-1.5 text-[8px] text-white/55">
                                                <LockKeyhole size={11} className="text-[var(--website-accent,#DCC18F)]" />
                                                Protected details
                                            </span>

                                            <span className="text-[8px] font-semibold text-[var(--website-accent,#DCC18F)]">
                                                Simple & convenient
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="mt-10 sm:mt-12">
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                                <SectionHeading
                                    eyebrow="Quick access"
                                    title="Popular Services"
                                    description="Choose from the services people use every day."
                                />

                                <button
                                    type="button"
                                    onClick={() => document.getElementById("all-services")?.scrollIntoView({ behavior: "smooth" })}
                                    className="inline-flex w-fit items-center gap-2 text-[10px] font-extrabold text-[var(--website-primary,#51232D)] transition hover:text-[var(--website-secondary,#B89559)]"
                                >
                                    View all services
                                    <ArrowRight size={14} />
                                </button>
                            </div>

                            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:gap-3">
                                {services.slice(0, 4).map((service, index) => (
                                    <ServiceCard
                                        key={service.id}
                                        service={service}
                                        onClick={selectService}
                                        featured={index === 0}
                                    />
                                ))}
                            </div>
                        </section>

                        <section id="all-services" className="mt-12 scroll-mt-6 sm:mt-14">
                            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
                                <SectionHeading
                                    eyebrow="Explore services"
                                    title="What would you like to pay?"
                                    description="Find your service and continue with your payment details."
                                />

                                <div className="relative w-full md:max-w-[350px]">
                                    <Search
                                        size={15}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--website-secondary,#B89559)]"
                                    />

                                    <input
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search payment services..."
                                        className={`${inputClass} bg-[var(--website-surface,#FFFFFF)] py-3.5 pl-10 pr-10`}
                                    />

                                    {search && (
                                        <button
                                            type="button"
                                            onClick={() => setSearch("")}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--website-secondary,#B89559)] transition hover:text-[var(--website-primary,#51232D)]"
                                        >
                                            <X size={14} />
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="mt-6 flex flex-wrap items-center gap-2">
                                {tabs.map((tab) => (
                                    <button
                                        type="button"
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`rounded-xl border px-4 py-2.5 text-[10px] font-bold transition-all ${
                                            activeTab === tab.id
                                                ? "border-[var(--website-primary,#51232D)] bg-[var(--website-primary,#51232D)] text-white shadow-md shadow-[color-mix(in_srgb,var(--website-primary,#51232D)_18%,transparent)]"
                                                : "border-[color-mix(in_srgb,var(--website-secondary,#B89559)_28%,transparent)] bg-[var(--website-surface,#FFFFFF)] text-[var(--website-text,#35151D)] hover:border-[var(--website-secondary,#B89559)] hover:bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_8%,var(--website-surface,#FFFFFF))] hover:text-[var(--website-primary,#51232D)]"
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}

                                <span className="ml-auto text-[9px] font-semibold text-[color-mix(in_srgb,var(--website-text,#35151D)_48%,transparent)]">
                                    {filteredServices.length} services
                                </span>
                            </div>

                            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 lg:gap-3">
                                {filteredServices.map((service) => (
                                    <ServiceCard
                                        key={service.id}
                                        service={service}
                                        onClick={selectService}
                                    />
                                ))}
                            </div>

                            {filteredServices.length === 0 && (
                                <div className="rounded-2xl border border-dashed border-[color-mix(in_srgb,var(--website-secondary,#B89559)_40%,transparent)] bg-[var(--website-surface,#FFFFFF)] px-5 py-14 text-center">
                                    <SearchX size={30} className="mx-auto text-[var(--website-secondary,#B89559)]" />

                                    <h3 className="mt-4 text-sm font-extrabold text-[var(--website-primary,#51232D)]">
                                        No services found
                                    </h3>

                                    <p className="mt-2 text-[10px] text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)]">
                                        Try another keyword or clear your filters.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch("");
                                            setActiveTab("all");
                                        }}
                                        className={`${primaryButton} mt-4`}
                                    >
                                        <RefreshCw size={13} />
                                        Clear Filters
                                    </button>
                                </div>
                            )}
                        </section>

                        <section className="mt-10 rounded-2xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_7%,var(--website-surface,#FFFFFF))] p-5 shadow-[0_8px_30px_color-mix(in_srgb,var(--website-primary,#51232D)_4%,transparent)] sm:mt-12 sm:p-7">
                            <div className="grid gap-6 sm:grid-cols-3">
                                <TrustItem
                                    icon={ShieldCheck}
                                    title="Secure Experience"
                                    description="A secure and convenient payment journey."
                                />
                                <TrustItem
                                    icon={Wallet}
                                    title="Easy Payments"
                                    description="Manage everyday payments with ease."
                                />
                                <TrustItem
                                    icon={Headphones}
                                    title="Customer Support"
                                    description="Assistance whenever you need it."
                                />
                            </div>
                        </section>

                        <section className="relative mt-9 overflow-hidden rounded-[22px] border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] bg-[var(--website-primary,#51232D)] px-6 py-7 text-white shadow-[0_16px_40px_color-mix(in_srgb,var(--website-primary,#51232D)_15%,transparent)] sm:flex sm:items-center sm:justify-between sm:px-9 sm:py-8">
                            <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-[var(--website-accent,#DCC18F)]/20" />

                            <div className="relative">
                                <p className="text-[9px] font-bold uppercase tracking-[2px] text-[var(--website-accent,#DCC18F)]">
                                    SIMPLE. CONVENIENT. TRANZIFT.
                                </p>

                                <h3 className="mt-2 text-lg font-extrabold sm:text-xl">
                                    Make everyday payments simpler.
                                </h3>

                                <p className="mt-2 text-[10px] text-white/65">
                                    Explore all available recharge and bill payment services.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => document.getElementById("all-services")?.scrollIntoView({ behavior: "smooth" })}
                                className="relative mt-5 inline-flex shrink-0 items-center gap-2 rounded-xl bg-[var(--website-accent,#DCC18F)] px-5 py-3 text-[10px] font-extrabold text-[var(--website-primary,#51232D)] transition hover:-translate-y-0.5 hover:brightness-110 sm:mt-0"
                            >
                                Explore Services
                                <ArrowRight size={14} />
                            </button>
                        </section>
                    </>
                ) : (
                    <section className="mx-auto w-full max-w-[1180px]">

                        <button
                            type="button"
                            onClick={resetForm}
                            className="mb-7 inline-flex items-center gap-2 text-[10px] font-bold text-[var(--website-primary,#51232D)] transition hover:text-[var(--website-secondary,#B89559)]"
                        >
                            <ArrowLeft size={15} />
                            Back to all services
                        </button>

                        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div>
                                <p className="mb-2 text-[9px] font-extrabold uppercase tracking-[2.5px] text-[var(--website-secondary,#B89559)]">
                                    TRANZIFT PAYMENT CENTRE
                                </p>

                                <h1 className="text-[28px] font-extrabold tracking-tight text-[var(--website-primary,#51232D)] sm:text-[36px]">
                                    {selectedService.name}
                                </h1>

                                <p className="mt-2 text-[11px] text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)]">
                                    {selectedService.desc}
                                </p>
                            </div>

                            <span className="inline-flex w-fit items-center gap-2 rounded-xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] bg-[var(--website-surface,#FFFFFF)] px-3.5 py-2.5 text-[9px] font-bold text-[var(--website-primary,#51232D)]">
                                <ShieldCheck size={15} className="text-[var(--website-secondary,#B89559)]" />
                                Secure experience
                            </span>
                        </div>

                        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                            <div className="rounded-xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] bg-[var(--website-surface,#FFFFFF)] p-3.5 shadow-sm">
                                <span className="text-[9px] font-semibold text-[color-mix(in_srgb,var(--website-text,#35151D)_55%,transparent)]">
                                    Selected service
                                </span>
                                <p className="mt-1.5 truncate text-[11px] font-extrabold text-[var(--website-primary,#51232D)]">
                                    {selectedService.name}
                                </p>
                            </div>

                            <div className="rounded-xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] bg-[var(--website-surface,#FFFFFF)] p-3.5 shadow-sm">
                                <span className="text-[9px] font-semibold text-[color-mix(in_srgb,var(--website-text,#35151D)_55%,transparent)]">
                                    Payment amount
                                </span>
                                <p className="mt-1.5 text-[11px] font-extrabold text-[var(--website-primary,#51232D)]">
                                    {amount ? `₹${Number(amount).toLocaleString("en-IN")}` : "Not entered"}
                                </p>
                            </div>

                            <div className="col-span-2 rounded-xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] bg-[var(--website-surface,#FFFFFF)] p-3.5 shadow-sm sm:col-span-1">
                                <span className="text-[9px] font-semibold text-[color-mix(in_srgb,var(--website-text,#35151D)_55%,transparent)]">
                                    Verification status
                                </span>

                                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-extrabold text-[var(--website-primary,#51232D)]">
                                    {verified ? (
                                        <>
                                            <CheckCircle2 size={13} className="text-[var(--website-secondary,#B89559)]" />
                                            Details verified
                                        </>
                                    ) : (
                                        "Awaiting details"
                                    )}
                                </p>
                            </div>
                        </div>

                        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">

                            <div className="min-w-0 overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] bg-[var(--website-surface,#FFFFFF)] shadow-[0_12px_40px_color-mix(in_srgb,var(--website-primary,#51232D)_7%,transparent)]">

                                <div className="flex items-center justify-between border-b border-[color-mix(in_srgb,var(--website-secondary,#B89559)_20%,transparent)] px-5 py-4 sm:px-7">
                                    <div className="flex items-center gap-3">
                                        <span className={softIcon}>
                                            <SelectedIcon size={19} />
                                        </span>

                                        <div>
                                            <h2 className="text-[12px] font-extrabold text-[var(--website-primary,#51232D)]">
                                                Payment information
                                            </h2>
                                            <p className="mt-1 text-[9px] text-[color-mix(in_srgb,var(--website-text,#35151D)_52%,transparent)]">
                                                Enter your details below
                                            </p>
                                        </div>
                                    </div>

                                    <span className="text-[9px] font-bold text-[var(--website-secondary,#B89559)]">
                                        STEP {verified ? "2" : "1"} / 2
                                    </span>
                                </div>

                                <div className="h-1 bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_14%,transparent)]">
                                    <div className={`h-full bg-[var(--website-secondary,#B89559)] transition-all duration-500 ${verified ? "w-full" : "w-1/2"}`} />
                                </div>

                                {verified ? (
                                    <div className="p-5 sm:p-8">
                                        <div className="mx-auto max-w-md text-center">
                                            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_15%,var(--website-background,#F8F5EF))] text-[var(--website-primary,#51232D)]">
                                                <CheckCircle2 size={32} />
                                            </span>

                                            <h2 className="mt-5 text-xl font-extrabold text-[var(--website-primary,#51232D)]">
                                                Details Verified
                                            </h2>

                                            <p className="mt-2 text-[10px] leading-6 text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)]">
                                                Your entered information passed the basic validation. Actual bill enquiry and payment require integration with a payment service provider.
                                            </p>
                                        </div>

                                        <div className="mx-auto mt-7 max-w-md rounded-xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] bg-[var(--website-background,#F8F5EF)] p-4 sm:p-5">
                                            <div className="mb-3 flex items-center justify-between border-b border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] pb-3">
                                                <p className="text-[10px] font-extrabold text-[var(--website-primary,#51232D)]">
                                                    Transaction summary
                                                </p>
                                                <Receipt size={17} className="text-[var(--website-secondary,#B89559)]" />
                                            </div>

                                            {[
                                                ["Service", selectedService.name],
                                                [selectedService.field, number],
                                                ["Operator", operator],
                                                ...(selectedService.id === "mobile" ? [["Circle", circle]] : [])
                                            ].map(([label, value]) => (
                                                <div key={label} className="flex justify-between gap-3 py-2.5">
                                                    <span className="text-[10px] text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)]">
                                                        {label}
                                                    </span>

                                                    <span className="break-all text-right text-[10px] font-bold text-[var(--website-primary,#51232D)]">
                                                        {value || "-"}
                                                    </span>
                                                </div>
                                            ))}

                                            <div className="mt-2 flex items-center justify-between border-t border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] pt-4">
                                                <span className="text-[11px] font-bold text-[var(--website-primary,#51232D)]">
                                                    Total amount
                                                </span>
                                                <span className="text-xl font-extrabold text-[var(--website-primary,#51232D)]">
                                                    ₹{Number(amount || 0).toLocaleString("en-IN")}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                                            <button
                                                type="button"
                                                onClick={() => setVerified(false)}
                                                className="rounded-xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_35%,transparent)] px-5 py-3.5 text-[10px] font-bold text-[var(--website-primary,#51232D)] transition hover:bg-[var(--website-background,#F8F5EF)]"
                                            >
                                                Edit details
                                            </button>

                                            <button
                                                type="button"
                                                onClick={resetForm}
                                                className={primaryButton}
                                            >
                                                <RotateCcw size={14} />
                                                Back to Services
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-7">
                                        <div>
                                            <h3 className="text-[13px] font-extrabold text-[var(--website-primary,#51232D)]">
                                                Enter your details
                                            </h3>

                                            <p className="mt-1.5 text-[10px] text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)]">
                                                Make sure your information is correct before continuing.
                                            </p>
                                        </div>

                                        <Field label={selectedService.field}>
                                            <input
                                                value={number}
                                                onChange={(e) => {
                                                    setNumber(
                                                        selectedService.id === "mobile"
                                                            ? e.target.value.replace(/\D/g, "").slice(0, 10)
                                                            : e.target.value
                                                    );
                                                    setError("");
                                                }}
                                                maxLength={selectedService.max || 40}
                                                placeholder={selectedService.placeholder}
                                                className={inputClass}
                                            />
                                        </Field>

                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <Field label="Select Operator / Provider">
                                                <select
                                                    value={operator}
                                                    onChange={(e) => {
                                                        setOperator(e.target.value);
                                                        setError("");
                                                    }}
                                                    className={inputClass}
                                                >
                                                    <option value="">Choose provider</option>
                                                    {operators.map((item) => (
                                                        <option key={item} value={item}>
                                                            {item}
                                                        </option>
                                                    ))}
                                                </select>
                                            </Field>

                                            {selectedService.id === "mobile" && (
                                                <Field label="Telecom Circle">
                                                    <select
                                                        value={circle}
                                                        onChange={(e) => {
                                                            setCircle(e.target.value);
                                                            setError("");
                                                        }}
                                                        className={inputClass}
                                                    >
                                                        <option value="">Select circle</option>
                                                        {circles.map((item) => (
                                                            <option key={item} value={item}>
                                                                {item}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </Field>
                                            )}
                                        </div>

                                        <div className="border-t border-[color-mix(in_srgb,var(--website-secondary,#B89559)_20%,transparent)]" />

                                        <Field label="Payment Amount">
                                            <div className="relative">
                                                <IndianRupee
                                                    size={16}
                                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--website-secondary,#B89559)]"
                                                />

                                                <input
                                                    type="number"
                                                    min="1"
                                                    max="100000"
                                                    value={amount}
                                                    onChange={(e) => {
                                                        setAmount(e.target.value);
                                                        setError("");
                                                    }}
                                                    placeholder="Enter amount"
                                                    className={`${inputClass} pl-11 text-sm font-bold`}
                                                />
                                            </div>

                                            <div className="mt-3 flex flex-wrap gap-2">
                                                {amounts.map((price) => (
                                                    <button
                                                        type="button"
                                                        key={price}
                                                        onClick={() => {
                                                            setAmount(String(price));
                                                            setError("");
                                                        }}
                                                        className={`rounded-lg border px-3.5 py-2.5 text-[10px] font-bold transition ${
                                                            amount === String(price)
                                                                ? "border-[var(--website-primary,#51232D)] bg-[var(--website-primary,#51232D)] text-white shadow-md"
                                                                : "border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] bg-[var(--website-background,#F8F5EF)] text-[var(--website-primary,#51232D)] hover:border-[var(--website-secondary,#B89559)] hover:bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_12%,var(--website-background,#F8F5EF))]"
                                                        }`}
                                                    >
                                                        ₹{price}
                                                    </button>
                                                ))}
                                            </div>
                                        </Field>

                                        {error && (
                                            <div className="flex items-start gap-2.5 rounded-xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_35%,transparent)] bg-[color-mix(in_srgb,var(--website-secondary,#B89559)_9%,var(--website-background,#F8F5EF))] p-3.5 text-[10px] leading-5 text-[var(--website-primary,#51232D)]">
                                                <CircleHelp size={15} className="mt-0.5 shrink-0 text-[var(--website-secondary,#B89559)]" />
                                                {error}
                                            </div>
                                        )}

                                        <button
                                            type="submit"
                                            className={`${primaryButton} w-full`}
                                        >
                                            Review Payment Details
                                            <ArrowRight size={15} />
                                        </button>

                                        <p className="flex items-center justify-center gap-1.5 text-center text-[9px] text-[color-mix(in_srgb,var(--website-text,#35151D)_50%,transparent)]">
                                            <LockKeyhole size={11} className="text-[var(--website-secondary,#B89559)]" />
                                            Your information is used for this payment flow.
                                        </p>
                                    </form>
                                )}
                            </div>

                            <aside className="space-y-4">
                                <div className="rounded-2xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] bg-[var(--website-surface,#FFFFFF)] p-5 shadow-[0_8px_28px_color-mix(in_srgb,var(--website-primary,#51232D)_5%,transparent)]">
                                    <div className="flex items-center gap-2.5 border-b border-[color-mix(in_srgb,var(--website-secondary,#B89559)_20%,transparent)] pb-4">
                                        <span className={softIcon}>
                                            <Fingerprint size={18} />
                                        </span>

                                        <h3 className="text-[11px] font-extrabold text-[var(--website-primary,#51232D)]">
                                            Payment security
                                        </h3>
                                    </div>

                                    <div className="mt-5 space-y-5">
                                        <TrustItem
                                            icon={LockKeyhole}
                                            title="Protected Details"
                                            description="Handle your payment information carefully."
                                        />

                                        <TrustItem
                                            icon={CreditCard}
                                            title="Easy Payments"
                                            description="A simple and convenient payment journey."
                                        />

                                        <TrustItem
                                            icon={BadgeCheck}
                                            title="Clear Process"
                                            description="Know each step before continuing."
                                        />
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] bg-[var(--website-surface,#FFFFFF)] p-5 shadow-[0_8px_28px_color-mix(in_srgb,var(--website-primary,#51232D)_5%,transparent)]">
                                    <span className={softIcon}>
                                        <Headphones size={18} />
                                    </span>

                                    <h3 className="mt-4 text-[12px] font-extrabold text-[var(--website-primary,#51232D)]">
                                        Need assistance?
                                    </h3>

                                    <p className="mt-2 text-[10px] leading-6 text-[color-mix(in_srgb,var(--website-text,#35151D)_60%,transparent)]">
                                        Our support team is here to help with your payment-related queries.
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-[color-mix(in_srgb,var(--website-secondary,#B89559)_25%,transparent)] bg-[var(--website-primary,#51232D)] p-5 text-white shadow-[0_10px_28px_color-mix(in_srgb,var(--website-primary,#51232D)_15%,transparent)]">
                                    <div className="flex items-center gap-2">
                                        <Clock3 size={16} className="text-[var(--website-accent,#DCC18F)]" />

                                        <p className="text-[10px] font-extrabold">
                                            Before you proceed
                                        </p>
                                    </div>

                                    <p className="mt-2 text-[9px] leading-5 text-white/65">
                                        Always verify your account details and selected provider before proceeding with a payment.
                                    </p>
                                </div>
                            </aside>
                        </div>
                    </section>
                )}
            </div>
        </main>
    );
}