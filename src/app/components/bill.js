
"use client";

import React, { useMemo, useState } from "react";
import {
    Smartphone, Tv, Zap, Droplets, Flame, Wifi, Phone, Car,
    Cable, Landmark, ShieldCheck, Building2, ArrowRight,
    ArrowLeft, Search, Clock3, CheckCircle2, CircleHelp,
    Headphones, CreditCard, Receipt, BadgeCheck, Sparkles,
    ChevronRight, LockKeyhole, Wallet, X, CircleCheck,
    IndianRupee, RotateCcw
} from "lucide-react";

const services = [
    { id: "mobile", name: "Mobile Recharge", desc: "Prepaid & Postpaid", category: "recharge", icon: Smartphone, field: "Mobile Number", placeholder: "Enter 10 digit mobile number", color: "#51232D", bg: "#F8ECEE", max: 10 },
    { id: "dth", name: "DTH Recharge", desc: "TV & Entertainment", category: "recharge", icon: Tv, field: "Subscriber ID", placeholder: "Enter subscriber ID", color: "#A77A35", bg: "#F8F1E5" },
    { id: "electricity", name: "Electricity", desc: "Pay your electricity bill", category: "utilities", icon: Zap, field: "Consumer Number", placeholder: "Enter consumer number", color: "#A77A35", bg: "#F9F3E4" },
    { id: "water", name: "Water Bill", desc: "Water utility payments", category: "utilities", icon: Droplets, field: "Consumer Number", placeholder: "Enter consumer number", color: "#527F99", bg: "#EAF2F6" },
    { id: "gas", name: "Gas Bill", desc: "Piped gas & LPG", category: "utilities", icon: Flame, field: "Consumer Number", placeholder: "Enter consumer number", color: "#B96A42", bg: "#F9EDE6" },
    { id: "broadband", name: "Broadband", desc: "Internet & WiFi bills", category: "utilities", icon: Wifi, field: "Account Number", placeholder: "Enter account number", color: "#77599C", bg: "#F0EBF7" },
    { id: "landline", name: "Landline", desc: "Telephone bill payments", category: "utilities", icon: Phone, field: "Telephone Number", placeholder: "Enter telephone number", color: "#568466", bg: "#EAF3ED" },
    { id: "fastag", name: "FASTag", desc: "Instant toll recharge", category: "other", icon: Car, field: "Vehicle Number", placeholder: "Enter vehicle number", color: "#A66D43", bg: "#F7EDE5" },
    { id: "cable", name: "Cable TV", desc: "Cable television bills", category: "other", icon: Cable, field: "Customer ID", placeholder: "Enter customer ID", color: "#77599C", bg: "#F0EBF7" },
    { id: "loan", name: "Loan Repayment", desc: "Pay your loan EMI", category: "other", icon: Landmark, field: "Loan Account Number", placeholder: "Enter loan account number", color: "#568466", bg: "#EAF3ED" },
    { id: "insurance", name: "Insurance", desc: "Insurance premium", category: "other", icon: ShieldCheck, field: "Policy Number", placeholder: "Enter policy number", color: "#A77A35", bg: "#F8F1E5" },
    { id: "education", name: "Education Fees", desc: "School & college fees", category: "other", icon: Building2, field: "Student ID", placeholder: "Enter student ID", color: "#527F99", bg: "#EAF2F6" }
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

const inputClass =
    "w-full rounded-xl border border-[#E9E2DA] bg-[#FCFBF9] px-4 py-3.5 text-xs font-medium text-[#51232D] outline-none transition placeholder:text-[#B5AAA1] hover:border-[#DCC18F] focus:border-[#B89559] focus:bg-white focus:ring-4 focus:ring-[#B89559]/10";

function ServiceCard({ service, onClick }) {
    if (!service) return null;

    const Icon = service.icon || Receipt;

    return (
        <button
            type="button"
            onClick={() => onClick(service)}
            className="group relative flex min-h-[94px] items-center gap-3.5 overflow-hidden rounded-2xl border border-[#EEE8E0] bg-white p-4 text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#DCC18F] hover:shadow-[0_12px_30px_rgba(81,35,45,0.08)]"
        >
            <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[15px] transition-transform duration-300 group-hover:scale-110"
                style={{ background: service.bg, color: service.color }}
            >
                <Icon size={22} strokeWidth={1.8} />
            </div>

            <div className="min-w-0 flex-1">
                <h3 className="text-[12px] font-bold text-[#51232D]">
                    {service.name}
                </h3>
                <p className="mt-1.5 text-[10px] text-[#96877F]">
                    {service.desc}
                </p>
            </div>

            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FAF8F4] text-[#B89559] transition-all group-hover:bg-[#51232D] group-hover:text-white">
                <ChevronRight size={15} />
            </div>
        </button>
    );
}

function Field({ label, children }) {
    return (
        <div>
            <label className="mb-2 block text-[11px] font-bold text-[#51232D]">
                {label} <span className="text-red-500">*</span>
            </label>
            {children}
        </div>
    );
}

function SectionHeading({ eyebrow, title, description }) {
    return (
        <div>
            <p className="text-[9px] font-bold uppercase tracking-[2.5px] text-[#B89559]">
                {eyebrow}
            </p>
            <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#51232D]">
                {title}
            </h2>
            {description && (
                <p className="mt-1.5 text-[11px] text-[#988B82]">
                    {description}
                </p>
            )}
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
        return services.filter((service) => {
            const categoryMatch =
                activeTab === "all" || service.category === activeTab;

            const searchMatch =
                service.name.toLowerCase().includes(search.toLowerCase()) ||
                service.desc.toLowerCase().includes(search.toLowerCase());

            return categoryMatch && searchMatch;
        });
    }, [activeTab, search]);

    const selectService = (service, initialNumber = "") => {
        if (!service || !service.id) return;

        setSelectedService(service);
        setNumber(initialNumber);
        setOperator("");
        setCircle("");
        setAmount("");
        setError("");
        setVerified(false);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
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
            setError(
                `Please enter your ${(selectedService.field || "payment details").toLowerCase()}.`
            );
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
        <main className="min-h-screen bg-[#FAF8F4] px-3 py-5 text-[#403632] sm:px-6 sm:py-8">
            <div className="mx-auto max-w-7xl">

                {!selectedService ? (
                    <>
                        <section className="relative overflow-hidden rounded-[26px] bg-[#51232D] shadow-[0_15px_45px_rgba(81,35,45,0.13)]">
                            <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border border-[#DCC18F]/10" />
                            <div className="pointer-events-none absolute -right-8 -top-16 h-64 w-64 rounded-full border border-[#DCC18F]/15" />
                            <div className="pointer-events-none absolute bottom-[-100px] left-[35%] h-64 w-64 rounded-full bg-[#DCC18F]/5 blur-3xl" />

                            <div className="relative grid items-center gap-8 p-6 sm:p-9 lg:grid-cols-[1fr_390px] lg:p-12">
                                <div>
                                    <div className="inline-flex items-center gap-2 rounded-full border border-[#DCC18F]/30 bg-white/[0.07] px-3.5 py-2">
                                        <Sparkles size={13} className="text-[#DCC18F]" />
                                        <span className="text-[9px] font-bold uppercase tracking-[2px] text-[#E5CCA0]">
                                            Welcome to Tranzift Payments
                                        </span>
                                    </div>

                                    <h1 className="mt-6 max-w-xl font-serif text-[34px] font-semibold leading-[1.2] text-white sm:text-[46px]">
                                        Payments made
                                        <span className="block text-[#DCC18F]">
                                            beautifully simple.
                                        </span>
                                    </h1>

                                    <p className="mt-4 max-w-md text-[11px] leading-7 text-white/65 sm:text-[12px]">
                                        Recharge, pay bills and manage your everyday
                                        payments — all from one simple and convenient
                                        destination.
                                    </p>

                                    <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
                                        <div className="flex items-center gap-2 text-[10px] font-semibold text-white/85">
                                            <ShieldCheck size={16} className="text-[#DCC18F]" />
                                            Secure Experience
                                        </div>
                                        <div className="flex items-center gap-2 text-[10px] font-semibold text-white/85">
                                            <Clock3 size={16} className="text-[#DCC18F]" />
                                            Convenient Payments
                                        </div>
                                        <div className="flex items-center gap-2 text-[10px] font-semibold text-white/85">
                                            <BadgeCheck size={16} className="text-[#DCC18F]" />
                                            Easy & Simple
                                        </div>
                                    </div>
                                </div>

                                <div className="relative rounded-[22px] border border-white/15 bg-white/[0.09] p-5 shadow-xl backdrop-blur-md sm:p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-[9px] font-bold uppercase tracking-[2px] text-[#DCC18F]">
                                                QUICK ACCESS
                                            </p>
                                            <h2 className="mt-2 text-lg font-bold text-white">
                                                Mobile Recharge
                                            </h2>
                                            <p className="mt-1 text-[10px] text-white/55">
                                                Recharge your number instantly.
                                            </p>
                                        </div>

                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCC18F]/15 text-[#DCC18F]">
                                            <Smartphone size={23} />
                                        </div>
                                    </div>

                                    <form
                                        className="mt-6"
                                        onSubmit={(e) => {
                                            e.preventDefault();

                                            if (!/^[6-9]\d{9}$/.test(quickNumber)) {
                                                return;
                                            }

                                            const mobileService = services.find(
                                                (s) => s.id === "mobile"
                                            );

                                            selectService(mobileService, quickNumber);
                                        }}
                                    >
                                        <label className="mb-2 block text-[10px] font-semibold text-white/85">
                                            Enter Mobile Number
                                        </label>

                                        <div className="flex overflow-hidden rounded-xl border border-white/10 bg-white">
                                            <span className="flex items-center border-r border-[#EAE1D6] px-3.5 text-xs font-bold text-[#51232D]">
                                                +91
                                            </span>

                                            <input
                                                type="tel"
                                                value={quickNumber}
                                                onChange={(e) =>
                                                    setQuickNumber(
                                                        e.target.value.replace(/\D/g, "").slice(0, 10)
                                                    )
                                                }
                                                maxLength={10}
                                                placeholder="00000 00000"
                                                className="min-w-0 flex-1 px-4 py-3.5 text-xs font-semibold text-[#51232D] outline-none placeholder:text-[#B5AAA1]"
                                            />

                                            {quickNumber.length === 10 && (
                                                <div className="flex items-center pr-3 text-[#568466]">
                                                    <CircleCheck size={18} />
                                                </div>
                                            )}
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={!/^[6-9]\d{9}$/.test(quickNumber)}
                                            className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#DCC18F] py-3.5 text-[11px] font-bold text-[#51232D] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            Continue to Recharge
                                            <ArrowRight size={15} />
                                        </button>
                                    </form>

                                    <div className="mt-4 flex items-center justify-center gap-2 text-[9px] text-white/50">
                                        <LockKeyhole size={12} />
                                        Your details are handled securely.
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="mt-9">
                            <div className="mb-4 flex items-end justify-between">
                                <SectionHeading
                                    eyebrow="Quick Access"
                                    title="Popular Services"
                                    description="Your everyday payments, just a tap away."
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        document.getElementById("all-services")?.scrollIntoView({
                                            behavior: "smooth"
                                        })
                                    }
                                    className="mb-1 hidden items-center gap-1.5 text-[10px] font-bold text-[#51232D] transition hover:text-[#B89559] sm:flex"
                                >
                                    View All Services <ArrowRight size={13} />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                {services.slice(0, 4).map((service) => (
                                    <ServiceCard
                                        key={service.id}
                                        service={service}
                                        onClick={selectService}
                                    />
                                ))}
                            </div>
                        </section>

                        <section id="all-services" className="mt-10 scroll-mt-6">
                            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                                <SectionHeading
                                    eyebrow="Explore & Discover"
                                    title="All Payment Services"
                                    description="Select a category and choose the service you need."
                                />

                                <div className="relative w-full md:w-64">
                                    <Search
                                        size={16}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B89559]"
                                    />

                                    <input
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search services..."
                                        className="w-full rounded-xl border border-[#E9E2DA] bg-white py-3 pl-10 pr-4 text-[11px] outline-none transition focus:border-[#B89559] focus:ring-4 focus:ring-[#B89559]/10"
                                    />

                                    {search && (
                                        <button
                                            type="button"
                                            onClick={() => setSearch("")}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#96877F]"
                                        >
                                            <X size={14} />
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
                                {tabs.map((tab) => (
                                    <button
                                        type="button"
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`shrink-0 rounded-full px-5 py-2.5 text-[10px] font-bold transition ${
                                            activeTab === tab.id
                                                ? "bg-[#51232D] text-white shadow-[0_5px_15px_rgba(81,35,45,0.15)]"
                                                : "border border-[#EAE1D6] bg-white text-[#75655D] hover:border-[#B89559] hover:text-[#51232D]"
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {filteredServices.map((service) => (
                                    <ServiceCard
                                        key={service.id}
                                        service={service}
                                        onClick={selectService}
                                    />
                                ))}
                            </div>

                            {filteredServices.length === 0 && (
                                <div className="rounded-2xl border border-dashed border-[#DCC18F] bg-white py-14 text-center">
                                    <Search size={27} className="mx-auto text-[#B89559]" />

                                    <p className="mt-3 text-sm font-bold text-[#51232D]">
                                        No services found
                                    </p>

                                    <p className="mt-1 text-[10px] text-[#96877F]">
                                        Try searching with another keyword.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch("");
                                            setActiveTab("all");
                                        }}
                                        className="mt-4 text-[10px] font-bold text-[#B89559]"
                                    >
                                        Clear Filters
                                    </button>
                                </div>
                            )}
                        </section>

                        <section className="mt-10 grid gap-3 sm:grid-cols-3">
                            {[
                                {
                                    icon: ShieldCheck,
                                    title: "Secure Experience",
                                    desc: "A secure and convenient payment journey."
                                },
                                {
                                    icon: Wallet,
                                    title: "Easy Payments",
                                    desc: "Manage your everyday payments easily."
                                },
                                {
                                    icon: Headphones,
                                    title: "Customer Support",
                                    desc: "Assistance whenever you need it."
                                }
                            ].map((item) => {
                                const Icon = item.icon;

                                return (
                                    <div
                                        key={item.title}
                                        className="flex items-center gap-4 rounded-2xl border border-[#EAE1D6] bg-white p-5"
                                    >
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F8F0E3] text-[#B89559]">
                                            <Icon size={20} />
                                        </div>

                                        <div>
                                            <h3 className="text-[11px] font-bold text-[#51232D]">
                                                {item.title}
                                            </h3>
                                            <p className="mt-1 text-[10px] text-[#96877F]">
                                                {item.desc}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </section>

                    </>
                ) : (
                    <section className="mx-auto max-w-5xl">
                        <button
                            type="button"
                            onClick={resetForm}
                            className="mb-5 inline-flex items-center gap-2 rounded-lg text-[11px] font-bold text-[#75655D] transition hover:text-[#51232D]"
                        >
                            <ArrowLeft size={15} />
                            Back to Services
                        </button>

                        <div className="mb-6">
                            <p className="text-[9px] font-bold uppercase tracking-[2.5px] text-[#B89559]">
                                TRANZIFT PAYMENTS
                            </p>

                            <h1 className="mt-2 font-serif text-2xl font-semibold text-[#51232D] sm:text-3xl">
                                {selectedService?.name || "Payment Service"}
                            </h1>

                            <p className="mt-2 text-[11px] text-[#96877F]">
                                {selectedService?.desc || "Enter your payment details to continue."}
                            </p>
                        </div>

                        <div className="mb-5 flex items-center gap-3 rounded-2xl border border-[#EAE1D6] bg-white p-4">
                            <div
                                className="flex h-11 w-11 items-center justify-center rounded-xl"
                                style={{
                                    background: selectedService?.bg || "#F8F0E3",
                                    color: selectedService?.color || "#51232D"
                                }}
                            >
                                <SelectedIcon size={21} />
                            </div>

                            <div className="flex-1">
                                <p className="text-[11px] font-bold text-[#51232D]">
                                    Payment Details
                                </p>
                                <p className="mt-1 text-[9px] text-[#96877F]">
                                    {verified
                                        ? "Review your entered information"
                                        : "Step 1 of 2 · Enter your information"}
                                </p>
                            </div>

                            <div className="rounded-full bg-[#EAF3ED] px-3 py-1.5 text-[9px] font-bold text-[#568466]">
                                <span className="flex items-center gap-1">
                                    <ShieldCheck size={12} /> Secure
                                </span>
                            </div>
                        </div>

                        <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
                            <div className="overflow-hidden rounded-[22px] border border-[#EAE1D6] bg-white shadow-[0_8px_30px_rgba(81,35,45,0.04)]">
                                <div className="h-1 bg-[#F0E6D5]">
                                    <div
                                        className={`h-full transition-all ${verified ? "w-full" : "w-1/2"}`}
                                        style={{ background: "#B89559" }}
                                    />
                                </div>

                                {verified ? (
                                    <div className="p-5 text-center sm:p-8">
                                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF3ED] text-[#568466]">
                                            <CheckCircle2 size={34} />
                                        </div>

                                        <h2 className="mt-5 font-serif text-2xl font-bold text-[#51232D]">
                                            Details Verified
                                        </h2>

                                        <p className="mx-auto mt-2 max-w-sm text-[11px] leading-6 text-[#96877F]">
                                            Your entered information passed validation.
                                            Actual bill enquiry and payment require
                                            integration with a payment service provider.
                                        </p>

                                        <div className="mx-auto mt-7 max-w-md rounded-2xl border border-[#EAE1D6] bg-[#FCFBF9] p-4 text-left">
                                            <div className="mb-3 flex items-center justify-between border-b border-[#EAE1D6] pb-3">
                                                <p className="text-[10px] font-bold text-[#51232D]">
                                                    Transaction Summary
                                                </p>
                                                <Receipt size={17} className="text-[#B89559]" />
                                            </div>

                                            {[
                                                ["Service", selectedService?.name || "-"],
                                                [selectedService?.field || "Payment Details", number],
                                                ["Operator", operator],
                                                ...(selectedService?.id === "mobile"
                                                    ? [["Circle", circle]]
                                                    : [])
                                            ].map(([label, value]) => (
                                                <div
                                                    key={label}
                                                    className="flex justify-between gap-3 py-2.5"
                                                >
                                                    <span className="text-[10px] text-[#96877F]">
                                                        {label}
                                                    </span>

                                                    <span className="break-all text-right text-[10px] font-bold text-[#51232D]">
                                                        {value || "-"}
                                                    </span>
                                                </div>
                                            ))}

                                            <div className="mt-2 flex items-center justify-between border-t border-[#EAE1D6] pt-4">
                                                <span className="text-[11px] font-bold text-[#51232D]">
                                                    Amount
                                                </span>
                                                <span className="text-xl font-bold text-[#51232D]">
                                                    ₹{Number(amount || 0).toLocaleString("en-IN")}
                                                </span>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={resetForm}
                                            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#51232D] px-7 py-3.5 text-[11px] font-bold text-white transition hover:bg-[#6B303D]"
                                        >
                                            <RotateCcw size={14} />
                                            Back to Services
                                        </button>
                                    </div>
                                ) : (
                                    <form
                                        onSubmit={handleSubmit}
                                        className="space-y-6 p-5 sm:p-7"
                                    >
                                        <div>
                                            <h3 className="text-sm font-bold text-[#51232D]">
                                                Enter Payment Information
                                            </h3>

                                            <p className="mt-1.5 text-[10px] text-[#96877F]">
                                                Provide the required details for your payment.
                                            </p>
                                        </div>

                                        <Field
                                            label={selectedService?.field || "Payment Details"}
                                        >
                                            <input
                                                value={number}
                                                onChange={(e) => {
                                                    setNumber(
                                                        selectedService?.id === "mobile"
                                                            ? e.target.value.replace(/\D/g, "").slice(0, 10)
                                                            : e.target.value
                                                    );
                                                    setError("");
                                                }}
                                                maxLength={selectedService?.max || 40}
                                                placeholder={
                                                    selectedService?.placeholder ||
                                                    "Enter payment details"
                                                }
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

                                            {selectedService?.id === "mobile" && (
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

                                        <div className="border-t border-[#F0EBE5]" />

                                        <Field label="Enter Payment Amount">
                                            <div className="relative">
                                                <IndianRupee
                                                    size={17}
                                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B89559]"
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
                                                        className={`rounded-lg border px-4 py-2.5 text-[10px] font-bold transition ${
                                                            amount === String(price)
                                                                ? "border-[#51232D] bg-[#51232D] text-white"
                                                                : "border-[#EAE1D6] bg-white text-[#75655D] hover:border-[#B89559] hover:text-[#51232D]"
                                                        }`}
                                                    >
                                                        ₹{price}
                                                    </button>
                                                ))}
                                            </div>
                                        </Field>

                                        {error && (
                                            <div className="flex items-start gap-2.5 rounded-xl border border-red-100 bg-red-50 p-3.5 text-[10px] leading-5 text-red-600">
                                                <CircleHelp size={15} className="mt-0.5 shrink-0" />
                                                {error}
                                            </div>
                                        )}

                                        <button
                                            type="submit"
                                            disabled={!selectedService}
                                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#51232D] py-4 text-[11px] font-bold text-white shadow-[0_6px_16px_rgba(81,35,45,0.15)] transition hover:bg-[#6B303D] disabled:opacity-50"
                                        >
                                            Review Payment Details
                                            <ArrowRight size={15} />
                                        </button>

                                        <p className="flex items-center justify-center gap-1.5 text-center text-[9px] text-[#A3978E]">
                                            <LockKeyhole size={11} />
                                            Secure payment experience by Tranzift.
                                        </p>
                                    </form>
                                )}
                            </div>

                            <aside className="space-y-4">
                                <div className="rounded-[20px] border border-[#EAE1D6] bg-white p-5">
                                    <div className="flex items-center gap-2">
                                        <ShieldCheck size={17} className="text-[#B89559]" />
                                        <h3 className="text-[11px] font-bold text-[#51232D]">
                                            Payment Security
                                        </h3>
                                    </div>

                                    <div className="mt-5 space-y-5">
                                        {[
                                            {
                                                icon: LockKeyhole,
                                                title: "Protected Details",
                                                desc: "Handle your payment information carefully."
                                            },
                                            {
                                                icon: CreditCard,
                                                title: "Easy Payments",
                                                desc: "A simple and convenient payment journey."
                                            },
                                            {
                                                icon: BadgeCheck,
                                                title: "Simple Process",
                                                desc: "Clear steps throughout your experience."
                                            }
                                        ].map((item) => {
                                            const Icon = item.icon;

                                            return (
                                                <div key={item.title} className="flex gap-3">
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F8F0E3] text-[#B89559]">
                                                        <Icon size={17} />
                                                    </div>

                                                    <div>
                                                        <p className="text-[10px] font-bold text-[#51232D]">
                                                            {item.title}
                                                        </p>
                                                        <p className="mt-1 text-[9px] leading-5 text-[#96877F]">
                                                            {item.desc}
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="overflow-hidden rounded-[20px] bg-[#51232D] p-5 text-white">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCC18F]/15 text-[#DCC18F]">
                                        <Headphones size={20} />
                                    </div>

                                    <h3 className="mt-4 text-sm font-bold">
                                        Need Assistance?
                                    </h3>

                                    <p className="mt-2 text-[10px] leading-6 text-white/60">
                                        Our support team is here to help with your
                                        payment-related queries.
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
