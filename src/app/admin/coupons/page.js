
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    TicketPercent,
    Plus,
    RefreshCw,
    Pencil,
    Trash2,
    CheckCircle2,
    XCircle,
    Clock3,
    CalendarDays,
    Tag,
    Package,
    CreditCard,
    Search,
    X,
    Loader2,
    AlertCircle,
    Percent,
    IndianRupee,
    Copy,
    Sparkles,
    Gift,
    ChevronRight,
    Layers3,
    ShieldCheck,
    Infinity as InfinityIcon,
} from "lucide-react";
import Swal from "sweetalert2";
import DataTable from "../DataTable";

const API_URL = (() => {
    const url = (
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
    ).replace(/\/+$/, "");

    return url.endsWith("/api") ? url : `${url}/api`;
})();

const PAYMENT_METHODS = [
    { value: "all", label: "All Methods", short: "All" },
    { value: "upi", label: "UPI", short: "UPI" },
    { value: "debit_card", label: "Debit Card", short: "Debit" },
    { value: "credit_card", label: "Credit Card", short: "Credit" },
    { value: "net_banking", label: "Net Banking", short: "Banking" },
    { value: "emi", label: "EMI", short: "EMI" },
];

const INITIAL_FORM = {
    title: "",
    description: "",
    coupon_code: "",
    product_ids: [],
    payment_methods: ["all"],
    discount_type: "percentage",
    discount_value: "",
    max_discount: "",
    min_order_amount: "0",
    start_date: "",
    expiry_date: "",
    usage_limit: "",
    status: "active",
};

function getToken() {
    if (typeof window === "undefined") return "";

    try {
        const keys = [
            "tranzift_token",
            "admin_token",
            "adminToken",
            "token",
            "accessToken",
            "access_token",
        ];

        for (const key of keys) {
            const value =
                localStorage.getItem(key) ||
                sessionStorage.getItem(key);

            if (value && value !== "null" && value !== "undefined") {
                return value.replace(/^Bearer\s+/i, "").trim();
            }
        }

        for (const name of keys) {
            const cookie = document.cookie
                .split(";")
                .find((item) => item.trim().startsWith(`${name}=`));

            if (cookie) {
                const value = decodeURIComponent(
                    cookie.trim().substring(name.length + 1)
                );

                if (value && value !== "null" && value !== "undefined") {
                    return value.replace(/^Bearer\s+/i, "").trim();
                }
            }
        }
    } catch (error) {
        console.error("Token reading error:", error);
    }

    return "";
}

async function readResponse(response) {
    const text = await response.text();

    if (!text) return {};

    try {
        return JSON.parse(text);
    } catch {
        throw new Error(`Invalid server response (${response.status}).`);
    }
}

function getRows(result, key) {
    if (Array.isArray(result)) return result;
    if (Array.isArray(result?.data)) return result.data;
    if (Array.isArray(result?.data?.[key])) return result.data[key];
    if (Array.isArray(result?.[key])) return result[key];
    if (Array.isArray(result?.data?.data)) return result.data.data;

    return [];
}

function getProductId(product) {
    if (!product) return "";

    return String(
        typeof product === "object"
            ? product._id || product.id || ""
            : product
    );
}

function getProductName(product) {
    if (!product) return "Unknown Product";

    if (typeof product === "object") {
        return (
            product.name ||
            product.product_name ||
            product.sku ||
            "Unknown Product"
        );
    }

    return String(product);
}

function getCouponProducts(coupon) {
    return Array.isArray(coupon?.product_ids)
        ? coupon.product_ids
        : [];
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function getDateInput(value) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatAmount(value) {
    return Number(value || 0).toLocaleString("en-IN", {
        maximumFractionDigits: 2,
    });
}

function getCouponState(coupon) {
    if (coupon?.status === "inactive") return "INACTIVE";

    const now = new Date();
    const start = coupon?.start_date
        ? new Date(coupon.start_date)
        : null;
    const expiry = coupon?.expiry_date
        ? new Date(coupon.expiry_date)
        : null;

    if (start && now < start) return "UPCOMING";
    if (expiry && now > expiry) return "EXPIRED";

    return "ACTIVE";
}

function StatusBadge({ status }) {
    const value = String(status || "INACTIVE").toUpperCase();

    const styles = {
        ACTIVE: "border-emerald-100 bg-emerald-50 text-emerald-700",
        INACTIVE: "border-slate-200 bg-slate-100 text-slate-600",
        EXPIRED: "border-red-100 bg-red-50 text-red-600",
        UPCOMING: "border-amber-100 bg-amber-50 text-amber-700",
    };

    const dots = {
        ACTIVE: "bg-emerald-500",
        INACTIVE: "bg-slate-400",
        EXPIRED: "bg-red-500",
        UPCOMING: "bg-amber-500",
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                styles[value] || styles.INACTIVE
            }`}
        >
            <span
                className={`h-1.5 w-1.5 rounded-full ${
                    dots[value] || dots.INACTIVE
                }`}
            />
            {value}
        </span>
    );
}

function ModalSection({ icon: Icon, title, subtitle, children }) {
    return (
        <section className="rounded-xl border border-slate-200/80 bg-white p-3.5 sm:p-4">
            <div className="mb-3.5 flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F8F5EF] text-[#51232D]">
                    <Icon size={15} />
                </div>

                <div className="min-w-0">
                    <h3 className="text-[11px] font-bold text-[#51232D] sm:text-xs">
                        {title}
                    </h3>
                    {subtitle && (
                        <p className="mt-0.5 text-[9px] text-slate-400">
                            {subtitle}
                        </p>
                    )}
                </div>
            </div>

            {children}
        </section>
    );
}

function CouponModal({
    open,
    coupon,
    products,
    saving,
    onClose,
    onSubmit,
}) {
    const [form, setForm] = useState(INITIAL_FORM);
    const [productSearch, setProductSearch] = useState("");

    useEffect(() => {
        if (!open) return;

        if (coupon) {
            setForm({
                title: coupon.title || "",
                description: coupon.description || "",
                coupon_code: coupon.coupon_code || "",
                product_ids: getCouponProducts(coupon).map(getProductId),
                payment_methods:
                    Array.isArray(coupon.payment_methods) &&
                    coupon.payment_methods.length
                        ? coupon.payment_methods
                        : ["all"],
                discount_type: coupon.discount_type || "percentage",
                discount_value: coupon.discount_value ?? "",
                max_discount: coupon.max_discount ?? "",
                min_order_amount: coupon.min_order_amount ?? "0",
                start_date: getDateInput(coupon.start_date),
                expiry_date: getDateInput(coupon.expiry_date),
                usage_limit: coupon.usage_limit ?? "",
                status: coupon.status || "active",
            });
        } else {
            setForm({
                ...INITIAL_FORM,
                start_date: getDateInput(new Date()),
            });
        }

        setProductSearch("");
    }, [coupon, open]);

    useEffect(() => {
        if (!open) return;

        const previousOverflow = document.body.style.overflow;

        const handleKeyDown = (event) => {
            if (event.key === "Escape" && !saving) {
                onClose();
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [open, saving, onClose]);

    const updateField = (name, value) => {
        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const toggleProduct = (id) => {
        if (!id) return;

        setForm((previous) => ({
            ...previous,
            product_ids: previous.product_ids.includes(id)
                ? previous.product_ids.filter((item) => item !== id)
                : [...previous.product_ids, id],
        }));
    };

    const togglePaymentMethod = (method) => {
        setForm((previous) => {
            if (method === "all") {
                return {
                    ...previous,
                    payment_methods: ["all"],
                };
            }

            const current = previous.payment_methods.filter(
                (item) => item !== "all"
            );

            const updated = current.includes(method)
                ? current.filter((item) => item !== method)
                : [...current, method];

            return {
                ...previous,
                payment_methods: updated.length ? updated : ["all"],
            };
        });
    };

    const filteredProducts = useMemo(() => {
        const search = productSearch.trim().toLowerCase();

        if (!search) return products;

        return products.filter((product) => {
            return (
                String(product.name || product.product_name || "")
                    .toLowerCase()
                    .includes(search) ||
                String(product.sku || "")
                    .toLowerCase()
                    .includes(search)
            );
        });
    }, [products, productSearch]);

    const selectedProducts = useMemo(() => {
        return form.product_ids.map((id) => {
            return (
                products.find((product) => getProductId(product) === id) || id
            );
        });
    }, [form.product_ids, products]);

    const discountPreview = useMemo(() => {
        const value = Number(form.discount_value || 0);

        if (!value) return "0";

        return form.discount_type === "percentage"
            ? `${formatAmount(value)}%`
            : `₹${formatAmount(value)}`;
    }, [form.discount_type, form.discount_value]);

    const handleSubmit = (event) => {
        event.preventDefault();

        if (!form.title.trim()) {
            Swal.fire({
                icon: "warning",
                title: "Coupon Title Required",
                text: "Please enter a coupon title.",
                confirmButtonColor: "#51232D",
            });
            return;
        }

        if (!form.coupon_code.trim()) {
            Swal.fire({
                icon: "warning",
                title: "Coupon Code Required",
                text: "Please enter a coupon code.",
                confirmButtonColor: "#51232D",
            });
            return;
        }

        if (!form.product_ids.length) {
            Swal.fire({
                icon: "warning",
                title: "Select Products",
                text: "Please select at least one product.",
                confirmButtonColor: "#51232D",
            });
            return;
        }

        if (!form.start_date || !form.expiry_date) {
            Swal.fire({
                icon: "warning",
                title: "Validity Required",
                text: "Please select both start and expiry dates.",
                confirmButtonColor: "#51232D",
            });
            return;
        }

        if (form.expiry_date < form.start_date) {
            Swal.fire({
                icon: "warning",
                title: "Invalid Date",
                text: "Expiry date cannot be earlier than the start date.",
                confirmButtonColor: "#51232D",
            });
            return;
        }

        if (
            !form.discount_value ||
            !Number.isFinite(Number(form.discount_value)) ||
            Number(form.discount_value) <= 0
        ) {
            Swal.fire({
                icon: "warning",
                title: "Invalid Discount",
                text: "Please enter a discount value greater than zero.",
                confirmButtonColor: "#51232D",
            });
            return;
        }

        if (
            form.discount_type === "percentage" &&
            Number(form.discount_value) > 100
        ) {
            Swal.fire({
                icon: "warning",
                title: "Invalid Discount",
                text: "Percentage discount cannot be greater than 100.",
                confirmButtonColor: "#51232D",
            });
            return;
        }

        if (
            form.max_discount !== "" &&
            Number(form.max_discount) < 0
        ) {
            Swal.fire({
                icon: "warning",
                title: "Invalid Maximum Discount",
                text: "Maximum discount cannot be negative.",
                confirmButtonColor: "#51232D",
            });
            return;
        }

        if (
            form.usage_limit !== "" &&
            Number(form.usage_limit) < 1
        ) {
            Swal.fire({
                icon: "warning",
                title: "Invalid Usage Limit",
                text: "Usage limit must be at least 1.",
                confirmButtonColor: "#51232D",
            });
            return;
        }

        onSubmit({
            ...form,
            coupon_code: form.coupon_code.trim().toUpperCase(),
            discount_value: Number(form.discount_value),
            max_discount:
                form.max_discount === ""
                    ? null
                    : Number(form.max_discount),
            min_order_amount: Number(form.min_order_amount || 0),
            usage_limit:
                form.usage_limit === ""
                    ? null
                    : Number(form.usage_limit),
            start_date: new Date(
                `${form.start_date}T00:00:00`
            ).toISOString(),
            expiry_date: new Date(
                `${form.expiry_date}T23:59:59`
            ).toISOString(),
        });
    };

    if (!open) return null;

    const inputClass =
        "mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 outline-none transition placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-[#B89559] focus:ring-2 focus:ring-[#B89559]/10";

    const labelClass =
        "text-[9px] font-bold uppercase tracking-[0.09em] text-slate-500";

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/65 p-2.5 backdrop-blur-[5px] sm:p-5"
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !saving
                ) {
                    onClose();
                }
            }}
        >
            <div className="flex max-h-[96vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/50 bg-[#F8F5EF] shadow-[0_25px_100px_rgba(15,23,42,0.28)] sm:max-h-[92vh] sm:rounded-2xl">

                <div className="relative shrink-0 overflow-hidden bg-white">
                    <div className="absolute right-0 top-0 h-32 w-64 rounded-full bg-[#DCC18F]/10 blur-3xl" />

                    <div className="relative flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-6 sm:py-4">
                        <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#51232D] text-white shadow-lg shadow-[#51232D]/15">
                                {coupon ? (
                                    <Pencil size={17} />
                                ) : (
                                    <TicketPercent size={19} />
                                )}
                            </div>

                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-sm font-bold tracking-tight text-[#51232D] sm:text-base">
                                        {coupon
                                            ? "Edit Coupon"
                                            : "Create New Coupon"}
                                    </h2>

                                    <span className="rounded-full border border-[#DCC18F]/50 bg-[#F8F5EF] px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-[#94713C]">
                                        {coupon ? "Update" : "New Campaign"}
                                    </span>
                                </div>

                                <p className="mt-0.5 hidden text-[10px] text-slate-400 sm:block">
                                    Manage discount offers and product eligibility.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                            <X size={16} />
                        </button>
                    </div>

                    <div className="relative flex items-center gap-2 border-b border-slate-100 bg-[#FCFBF9] px-4 py-2.5 sm:px-6">
                        <Sparkles size={13} className="text-[#B89559]" />
                        <p className="text-[9px] font-medium text-slate-500 sm:text-[10px]">
                            Create an exclusive offer for your Tranzift customers.
                        </p>
                        <div className="ml-auto hidden items-center gap-1.5 sm:flex">
                            <ShieldCheck size={12} className="text-emerald-600" />
                            <span className="text-[9px] font-semibold text-slate-500">
                                Admin Coupon Setup
                            </span>
                        </div>
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                        <div className="grid grid-cols-1 items-start gap-4 p-3.5 sm:gap-5 sm:p-5 lg:grid-cols-[minmax(0,1fr)_260px] lg:p-5">

                            <div className="min-w-0 space-y-3.5">

                                <ModalSection
                                    icon={Tag}
                                    title="Basic Information"
                                    subtitle="Set the name and unique coupon code."
                                >
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div>
                                            <label className={labelClass}>
                                                Coupon Title *
                                            </label>
                                            <input
                                                required
                                                className={inputClass}
                                                placeholder="e.g. Festival Special"
                                                value={form.title}
                                                onChange={(e) =>
                                                    updateField("title", e.target.value)
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Coupon Code *
                                            </label>
                                            <div className="relative">
                                                <input
                                                    required
                                                    className={`${inputClass} pr-10 font-bold uppercase tracking-wider text-[#51232D]`}
                                                    placeholder="SAVE20"
                                                    value={form.coupon_code}
                                                    onChange={(e) =>
                                                        updateField(
                                                            "coupon_code",
                                                            e.target.value
                                                                .toUpperCase()
                                                                .replace(/\s/g, "")
                                                        )
                                                    }
                                                />
                                                <TicketPercent
                                                    size={14}
                                                    className="absolute right-3 top-[19px] text-[#B89559]"
                                                />
                                            </div>
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className={labelClass}>
                                                Description
                                            </label>
                                            <textarea
                                                rows={2}
                                                className="mt-1.5 w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#B89559] focus:ring-2 focus:ring-[#B89559]/10"
                                                placeholder="Write a short description about this offer..."
                                                value={form.description}
                                                onChange={(e) =>
                                                    updateField("description", e.target.value)
                                                }
                                            />
                                        </div>
                                    </div>
                                </ModalSection>

                                <ModalSection
                                    icon={Package}
                                    title="Product Assignment"
                                    subtitle="Choose which gift card products can use this coupon."
                                >
                                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-[10px] text-slate-400">
                                            Select one or more products
                                        </span>

                                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F8F5EF] px-2.5 py-1 text-[9px] font-bold text-[#51232D]">
                                            <CheckCircle2 size={11} />
                                            {form.product_ids.length} Selected
                                        </span>
                                    </div>

                                    <div className="relative mb-2.5">
                                        <Search
                                            size={14}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                        />
                                        <input
                                            value={productSearch}
                                            onChange={(e) =>
                                                setProductSearch(e.target.value)
                                            }
                                            placeholder="Search product name or SKU..."
                                            className="h-9 w-full rounded-lg border border-slate-200 bg-[#FCFCFC] pl-9 pr-3 text-[11px] outline-none transition focus:border-[#B89559]"
                                        />
                                        {productSearch && (
                                            <button
                                                type="button"
                                                onClick={() => setProductSearch("")}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                            >
                                                <X size={13} />
                                            </button>
                                        )}
                                    </div>

                                    <div className="max-h-40 space-y-1 overflow-y-auto rounded-lg border border-slate-100 bg-[#FCFCFC] p-1.5 sm:max-h-44">
                                        {filteredProducts.map((product, index) => {
                                            const id = getProductId(product);
                                            const checked =
                                                form.product_ids.includes(id);

                                            if (!id) return null;

                                            return (
                                                <label
                                                    key={id || index}
                                                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-2.5 py-2 transition ${
                                                        checked
                                                            ? "border-[#DCC18F] bg-[#F8F5EF]"
                                                            : "border-transparent hover:bg-white"
                                                    }`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={checked}
                                                        onChange={() => toggleProduct(id)}
                                                        className="h-3.5 w-3.5 shrink-0 accent-[#51232D]"
                                                    />

                                                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white text-[#B89559]">
                                                        <Gift size={13} />
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <p className="truncate text-[10px] font-semibold text-slate-700">
                                                            {getProductName(product)}
                                                        </p>
                                                        <p className="mt-0.5 text-[9px] text-slate-400">
                                                            SKU: {product.sku || "—"}
                                                        </p>
                                                    </div>

                                                    {checked && (
                                                        <CheckCircle2
                                                            size={14}
                                                            className="shrink-0 text-[#B89559]"
                                                        />
                                                    )}
                                                </label>
                                            );
                                        })}

                                        {!filteredProducts.length && (
                                            <div className="py-6 text-center">
                                                <Package
                                                    size={20}
                                                    className="mx-auto mb-1.5 text-slate-300"
                                                />
                                                <p className="text-[10px] text-slate-400">
                                                    No products found.
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {selectedProducts.length > 0 && (
                                        <div className="mt-3 border-t border-slate-100 pt-3">
                                            <p className="mb-2 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                                Selected Products
                                            </p>

                                            <div className="flex flex-wrap gap-1.5">
                                                {selectedProducts.map((product, index) => {
                                                    const id = getProductId(product);

                                                    return (
                                                        <span
                                                            key={id || index}
                                                            className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-[#DCC18F]/50 bg-[#F8F5EF] py-1 pl-2 pr-1.5 text-[9px] font-semibold text-[#51232D]"
                                                        >
                                                            <span className="max-w-[150px] truncate">
                                                                {getProductName(product)}
                                                            </span>

                                                            <button
                                                                type="button"
                                                                onClick={() => toggleProduct(id)}
                                                                className="rounded p-0.5 hover:bg-[#DCC18F]/40"
                                                            >
                                                                <X size={11} />
                                                            </button>
                                                        </span>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </ModalSection>

                                <ModalSection
                                    icon={CreditCard}
                                    title="Payment Methods"
                                    subtitle="Select the payment methods eligible for this offer."
                                >
                                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                        {PAYMENT_METHODS.map((method) => {
                                            const checked =
                                                form.payment_methods.includes(
                                                    method.value
                                                );

                                            return (
                                                <button
                                                    key={method.value}
                                                    type="button"
                                                    onClick={() =>
                                                        togglePaymentMethod(method.value)
                                                    }
                                                    className={`flex min-h-10 items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition ${
                                                        checked
                                                            ? "border-[#B89559] bg-[#F8F5EF] text-[#51232D]"
                                                            : "border-slate-200 bg-white text-slate-500 hover:border-[#DCC18F]"
                                                    }`}
                                                >
                                                    <span className="text-[10px] font-semibold">
                                                        {method.label}
                                                    </span>

                                                    {checked ? (
                                                        <CheckCircle2
                                                            size={13}
                                                            className="shrink-0 text-[#B89559]"
                                                        />
                                                    ) : (
                                                        <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-slate-300" />
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </ModalSection>

                                <ModalSection
                                    icon={Percent}
                                    title="Discount Configuration"
                                    subtitle="Configure the discount amount and order conditions."
                                >
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div>
                                            <label className={labelClass}>
                                                Discount Type *
                                            </label>
                                            <select
                                                required
                                                className={inputClass}
                                                value={form.discount_type}
                                                onChange={(e) =>
                                                    updateField("discount_type", e.target.value)
                                                }
                                            >
                                                <option value="percentage">
                                                    Percentage (%)
                                                </option>
                                                <option value="fixed">
                                                    Fixed Amount (₹)
                                                </option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Discount Value *
                                            </label>
                                            <div className="relative">
                                                <input
                                                    required
                                                    type="number"
                                                    min="0"
                                                    max={
                                                        form.discount_type === "percentage"
                                                            ? "100"
                                                            : undefined
                                                    }
                                                    step="0.01"
                                                    className={`${inputClass} pr-9`}
                                                    placeholder="Enter value"
                                                    value={form.discount_value}
                                                    onChange={(e) =>
                                                        updateField(
                                                            "discount_value",
                                                            e.target.value
                                                        )
                                                    }
                                                />
                                                <span className="absolute right-3 top-[19px] text-[11px] font-bold text-[#B89559]">
                                                    {form.discount_type === "percentage"
                                                        ? "%"
                                                        : "₹"}
                                                </span>
                                            </div>
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Maximum Discount
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                className={inputClass}
                                                placeholder="Optional"
                                                value={form.max_discount}
                                                onChange={(e) =>
                                                    updateField(
                                                        "max_discount",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Minimum Order Amount
                                            </label>
                                            <div className="relative">
                                                <IndianRupee
                                                    size={13}
                                                    className="absolute left-3 top-[19px] text-slate-400"
                                                />
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    className={`${inputClass} pl-8`}
                                                    placeholder="0"
                                                    value={form.min_order_amount}
                                                    onChange={(e) =>
                                                        updateField(
                                                            "min_order_amount",
                                                            e.target.value
                                                        )
                                                    }
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </ModalSection>

                                <ModalSection
                                    icon={CalendarDays}
                                    title="Validity & Usage"
                                    subtitle="Set the coupon activation period and usage limit."
                                >
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div>
                                            <label className={labelClass}>
                                                Start Date *
                                            </label>
                                            <input
                                                required
                                                type="date"
                                                className={inputClass}
                                                value={form.start_date}
                                                onChange={(e) =>
                                                    updateField("start_date", e.target.value)
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Expiry Date *
                                            </label>
                                            <input
                                                required
                                                type="date"
                                                min={form.start_date || undefined}
                                                className={inputClass}
                                                value={form.expiry_date}
                                                onChange={(e) =>
                                                    updateField("expiry_date", e.target.value)
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Usage Limit
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                step="1"
                                                className={inputClass}
                                                placeholder="Unlimited if empty"
                                                value={form.usage_limit}
                                                onChange={(e) =>
                                                    updateField("usage_limit", e.target.value)
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Coupon Status
                                            </label>
                                            <select
                                                className={inputClass}
                                                value={form.status}
                                                onChange={(e) =>
                                                    updateField("status", e.target.value)
                                                }
                                            >
                                                <option value="active">Active</option>
                                                <option value="inactive">Inactive</option>
                                            </select>
                                        </div>
                                    </div>
                                </ModalSection>
                            </div>

                            <aside className="min-w-0 space-y-3 lg:sticky lg:top-0">
                                <div className="overflow-hidden rounded-xl border border-[#DCC18F]/50 bg-white shadow-sm">
                                    <div className="flex items-center justify-between bg-[#51232D] px-3.5 py-3 text-white">
                                        <div className="flex items-center gap-2">
                                            <TicketPercent size={15} />
                                            <span className="text-[10px] font-bold">
                                                Coupon Preview
                                            </span>
                                        </div>
                                        <Sparkles
                                            size={14}
                                            className="text-[#DCC18F]"
                                        />
                                    </div>

                                    <div className="relative overflow-hidden bg-[#FCFAF6] p-4">
                                        <div className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border border-[#DCC18F]/50 bg-white" />
                                        <div className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border border-[#DCC18F]/50 bg-white" />

                                        <div className="border-b border-dashed border-[#DCC18F] pb-4 text-center">
                                            <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-[#51232D] text-white">
                                                <Gift size={17} />
                                            </div>

                                            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#B89559]">
                                                Special Offer
                                            </p>

                                            <h3 className="mt-1 line-clamp-2 text-sm font-bold text-[#51232D]">
                                                {form.title || "Your Coupon Title"}
                                            </h3>

                                            <p className="mt-1 text-[9px] text-slate-400">
                                                {form.description ||
                                                    "Exclusive savings for your customers"}
                                            </p>

                                            <div className="mt-4 rounded-lg border border-dashed border-[#B89559] bg-white px-3 py-3">
                                                <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-slate-400">
                                                    Use Coupon Code
                                                </p>
                                                <p className="mt-1 break-all text-base font-extrabold tracking-[0.13em] text-[#51232D]">
                                                    {form.coupon_code || "YOURCODE"}
                                                </p>
                                            </div>

                                            <div className="mt-4">
                                                <p className="text-[9px] font-semibold text-slate-400">
                                                    YOU SAVE
                                                </p>
                                                <p className="mt-1 text-3xl font-extrabold leading-none text-[#51232D]">
                                                    {discountPreview}
                                                </p>
                                                <p className="mt-1 text-[9px] text-slate-400">
                                                    {form.discount_type === "percentage"
                                                        ? "Discount on eligible order"
                                                        : "Flat discount on eligible order"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="space-y-2.5 pt-3">
                                            <div className="flex items-center justify-between text-[9px]">
                                                <span className="text-slate-400">
                                                    Products
                                                </span>
                                                <span className="font-bold text-[#51232D]">
                                                    {form.product_ids.length} Selected
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between text-[9px]">
                                                <span className="text-slate-400">
                                                    Payment Methods
                                                </span>
                                                <span className="max-w-[130px] truncate font-bold text-[#51232D]">
                                                    {form.payment_methods.includes("all")
                                                        ? "All Methods"
                                                        : `${form.payment_methods.length} Selected`}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between text-[9px]">
                                                <span className="text-slate-400">
                                                    Minimum Order
                                                </span>
                                                <span className="font-bold text-[#51232D]">
                                                    ₹{formatAmount(form.min_order_amount)}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between text-[9px]">
                                                <span className="text-slate-400">
                                                    Maximum Discount
                                                </span>
                                                <span className="font-bold text-[#51232D]">
                                                    {form.max_discount
                                                        ? `₹${formatAmount(form.max_discount)}`
                                                        : "No Limit"}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between text-[9px]">
                                                <span className="text-slate-400">
                                                    Usage Limit
                                                </span>
                                                <span className="font-bold text-[#51232D]">
                                                    {form.usage_limit || "Unlimited"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-slate-100 px-3.5 py-3">
                                        <span className="text-[9px] font-semibold text-slate-500">
                                            Coupon Status
                                        </span>

                                        <span
                                            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[9px] font-bold ${
                                                form.status === "active"
                                                    ? "bg-emerald-50 text-emerald-700"
                                                    : "bg-slate-100 text-slate-500"
                                            }`}
                                        >
                                            <span
                                                className={`h-1.5 w-1.5 rounded-full ${
                                                    form.status === "active"
                                                        ? "bg-emerald-500"
                                                        : "bg-slate-400"
                                                }`}
                                            />
                                            {form.status.toUpperCase()}
                                        </span>
                                    </div>
                                </div>

                                <div className="rounded-xl border border-[#DCC18F]/40 bg-white p-3.5">
                                    <div className="flex items-center gap-2">
                                        <ShieldCheck
                                            size={15}
                                            className="text-[#B89559]"
                                        />
                                        <p className="text-[10px] font-bold text-[#51232D]">
                                            Coupon Guidelines
                                        </p>
                                    </div>

                                    <ul className="mt-2.5 space-y-2">
                                        {[
                                            "Choose at least one eligible product.",
                                            "Set a valid start and expiry date.",
                                            "Percentage discount cannot exceed 100%.",
                                            "Inactive coupons cannot be applied.",
                                        ].map((item, index) => (
                                            <li
                                                key={index}
                                                className="flex items-start gap-2 text-[9px] leading-4 text-slate-500"
                                            >
                                                <CheckCircle2
                                                    size={11}
                                                    className="mt-0.5 shrink-0 text-[#B89559]"
                                                />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </aside>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-white px-3.5 py-3 sm:px-5">
                        <div className="hidden items-center gap-1.5 sm:flex">
                            <ShieldCheck
                                size={13}
                                className="text-emerald-600"
                            />
                            <span className="text-[9px] font-medium text-slate-400">
                                Review your coupon before saving.
                            </span>
                        </div>

                        <div className="ml-auto flex items-center gap-2">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={saving}
                                className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-[10px] font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex h-9 min-w-[125px] items-center justify-center gap-2 rounded-lg bg-[#51232D] px-4 text-[10px] font-bold text-white shadow-md shadow-[#51232D]/10 transition hover:bg-[#3e1922] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving ? (
                                    <Loader2
                                        size={13}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <CheckCircle2 size={13} />
                                )}

                                {saving
                                    ? "Saving..."
                                    : coupon
                                        ? "Update Coupon"
                                        : "Create Coupon"}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function CouponsPage() {
    const [coupons, setCoupons] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [productsLoading, setProductsLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedCoupon, setSelectedCoupon] = useState(null);
    const [error, setError] = useState("");
    const [actionId, setActionId] = useState("");

    const getAuthHeaders = useCallback(() => {
        const token = getToken();

        if (!token) {
            throw new Error("Admin token not found. Please login again.");
        }

        return {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
        };
    }, []);

    const fetchCoupons = useCallback(async (showLoader = true) => {
        try {
            if (showLoader) {
                setLoading(true);
                setError("");
            }

            const response = await fetch(`${API_URL}/coupons`, {
                method: "GET",
                headers: getAuthHeaders(),
                cache: "no-store",
            });

            const result = await readResponse(response);

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    "Admin session invalid or expired. Please login again."
                );
            }

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.message || "Unable to fetch coupons."
                );
            }

            setCoupons(getRows(result, "coupons"));
            return true;
        } catch (err) {
            console.error("Fetch Coupons Error:", err);

            if (showLoader) {
                setCoupons([]);
                setError(err.message || "Unable to fetch coupons.");
            }

            return false;
        } finally {
            if (showLoader) setLoading(false);
        }
    }, [getAuthHeaders]);

    const fetchProducts = useCallback(async () => {
        try {
            setProductsLoading(true);

            const response = await fetch(
                `${API_URL}/woohoo/products?page=1&limit=1000`,
                {
                    method: "GET",
                    headers: getAuthHeaders(),
                    cache: "no-store",
                }
            );

            const result = await readResponse(response);

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    "Admin session invalid or expired. Please login again."
                );
            }

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.message || "Unable to fetch products."
                );
            }

            setProducts(getRows(result, "products"));
        } catch (err) {
            console.error("Fetch Products Error:", err);

            Swal.fire({
                icon: "error",
                title: "Products Not Loaded",
                text: err.message || "Unable to load products.",
                confirmButtonColor: "#51232D",
            });
        } finally {
            setProductsLoading(false);
        }
    }, [getAuthHeaders]);

    useEffect(() => {
        fetchCoupons();
        fetchProducts();
    }, [fetchCoupons, fetchProducts]);

    const openCreateModal = () => {
        setSelectedCoupon(null);
        setModalOpen(true);
    };

    const openEditModal = useCallback((coupon) => {
        setSelectedCoupon(coupon);
        setModalOpen(true);
    }, []);

    const closeModal = useCallback(() => {
        if (saving) return;

        setModalOpen(false);
        setSelectedCoupon(null);
    }, [saving]);

    const saveCoupon = async (payload) => {
        try {
            setSaving(true);

            const isEditing = Boolean(
                selectedCoupon?._id || selectedCoupon?.id
            );

            const id = selectedCoupon?._id || selectedCoupon?.id;

            const response = await fetch(
                isEditing
                    ? `${API_URL}/coupons/${encodeURIComponent(id)}`
                    : `${API_URL}/coupons`,
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: {
                        ...getAuthHeaders(),
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            );

            const result = await readResponse(response);

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    "Admin session invalid or expired. Please login again."
                );
            }

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.message || "Unable to save coupon."
                );
            }

            setModalOpen(false);
            setSelectedCoupon(null);

            await fetchCoupons(false);

            Swal.fire({
                icon: "success",
                title: isEditing ? "Coupon Updated" : "Coupon Created",
                text:
                    result.message ||
                    (isEditing
                        ? "Coupon updated successfully."
                        : "New coupon created successfully."),
                confirmButtonColor: "#51232D",
                timer: 2200,
                showConfirmButton: false,
            });
        } catch (err) {
            console.error("Save Coupon Error:", err);

            Swal.fire({
                icon: "error",
                title: "Unable to Save",
                text: err.message || "Something went wrong.",
                confirmButtonColor: "#51232D",
            });
        } finally {
            setSaving(false);
        }
    };

    const deleteCoupon = async (coupon) => {
        const id = coupon?._id || coupon?.id;

        if (!id) return;

        const confirmation = await Swal.fire({
            title: "Delete Coupon?",
            text: `Are you sure you want to delete "${coupon.coupon_code}"? This action cannot be undone.`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Delete",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#51232D",
            cancelButtonColor: "#64748b",
            reverseButtons: true,
        });

        if (!confirmation.isConfirmed) return;

        try {
            setActionId(String(id));

            const response = await fetch(
                `${API_URL}/coupons/${encodeURIComponent(id)}`,
                {
                    method: "DELETE",
                    headers: getAuthHeaders(),
                }
            );

            const result = await readResponse(response);

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    "Admin session invalid or expired. Please login again."
                );
            }

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.message || "Unable to delete coupon."
                );
            }

            await fetchCoupons(false);

            Swal.fire({
                icon: "success",
                title: "Deleted",
                text: result.message || "Coupon deleted successfully.",
                confirmButtonColor: "#51232D",
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Delete Failed",
                text: err.message || "Unable to delete coupon.",
                confirmButtonColor: "#51232D",
            });
        } finally {
            setActionId("");
        }
    };

    const toggleCouponStatus = async (coupon) => {
        const id = coupon?._id || coupon?.id;

        if (!id) return;

        const nextStatus =
            coupon.status === "active" ? "inactive" : "active";

        const confirmation = await Swal.fire({
            title: `${
                nextStatus === "active" ? "Activate" : "Deactivate"
            } Coupon?`,
            text: `Do you want to ${
                nextStatus === "active" ? "activate" : "deactivate"
            } ${coupon.coupon_code}?`,
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Confirm",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#51232D",
        });

        if (!confirmation.isConfirmed) return;

        try {
            setActionId(String(id));

            const response = await fetch(
                `${API_URL}/coupons/${encodeURIComponent(id)}/status`,
                {
                    method: "PATCH",
                    headers: {
                        ...getAuthHeaders(),
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ status: nextStatus }),
                }
            );

            const result = await readResponse(response);

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    "Admin session invalid or expired. Please login again."
                );
            }

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.message || "Unable to update coupon status."
                );
            }

            await fetchCoupons(false);

            Swal.fire({
                icon: "success",
                title: "Status Updated",
                text:
                    result.message ||
                    `Coupon ${nextStatus} successfully.`,
                confirmButtonColor: "#51232D",
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Update Failed",
                text: err.message || "Unable to update status.",
                confirmButtonColor: "#51232D",
            });
        } finally {
            setActionId("");
        }
    };

    const copyCouponCode = async (code) => {
        try {
            await navigator.clipboard.writeText(code);

            Swal.fire({
                toast: true,
                position: "top-end",
                icon: "success",
                title: "Coupon code copied",
                showConfirmButton: false,
                timer: 1500,
            });
        } catch {
            Swal.fire({
                icon: "info",
                title: "Coupon Code",
                text: code,
                confirmButtonColor: "#51232D",
            });
        }
    };

    const stats = useMemo(() => {
        const active = coupons.filter(
            (coupon) => getCouponState(coupon) === "ACTIVE"
        ).length;

        const inactive = coupons.filter(
            (coupon) => coupon.status === "inactive"
        ).length;

        const expired = coupons.filter(
            (coupon) => getCouponState(coupon) === "EXPIRED"
        ).length;

        const upcoming = coupons.filter(
            (coupon) => getCouponState(coupon) === "UPCOMING"
        ).length;

        return {
            total: coupons.length,
            active,
            inactive,
            expired,
            upcoming,
        };
    }, [coupons]);

    const tableData = useMemo(() => {
        return coupons.map((coupon, index) => {
            const assignedProducts = getCouponProducts(coupon);

            return {
                ...coupon,
                _tableId: coupon._id || coupon.id || index,
                tableCode: coupon.coupon_code || "—",
                tableTitle: coupon.title || "—",
                tableProducts:
                    assignedProducts.map(getProductName).join(", ") ||
                    "No products",
                tableDiscount:
                    coupon.discount_type === "percentage"
                        ? `${formatAmount(coupon.discount_value)}%`
                        : `₹${formatAmount(coupon.discount_value)}`,
                tablePaymentMethods: (
                    Array.isArray(coupon.payment_methods)
                        ? coupon.payment_methods
                        : []
                )
                    .map((method) => {
                        const found = PAYMENT_METHODS.find(
                            (item) => item.value === method
                        );

                        return found?.label || method;
                    })
                    .join(", ") || "—",
                tableValidity: `${formatDate(
                    coupon.start_date
                )} - ${formatDate(coupon.expiry_date)}`,
                tableUsage: `${coupon.used_count || 0} / ${
                    coupon.usage_limit ?? "Unlimited"
                }`,
                tableStatus: getCouponState(coupon),
            };
        });
    }, [coupons]);

    const columns = useMemo(() => [
        {
            id: "coupon",
            accessorKey: "tableCode",
            header: "COUPON",
            size: 190,
            cell: ({ row }) => {
                const coupon = row.original;

                return (
                    <div className="min-w-[145px]">
                        <div className="flex items-center gap-1.5">
                            <p className="whitespace-nowrap text-xs font-bold tracking-wide text-[#51232D]">
                                {coupon.tableCode}
                            </p>
                            <button
                                type="button"
                                onClick={() =>
                                    copyCouponCode(coupon.tableCode)
                                }
                                title="Copy coupon code"
                                className="rounded p-1 text-slate-400 transition hover:bg-[#F8F5EF] hover:text-[#51232D]"
                            >
                                <Copy size={12} />
                            </button>
                        </div>
                        <p className="mt-1 text-[10px] text-slate-500">
                            {coupon.tableTitle}
                        </p>
                    </div>
                );
            },
        },
        {
            id: "products",
            accessorKey: "tableProducts",
            header: "ASSIGNED PRODUCTS",
            size: 230,
            cell: ({ row }) => {
                const productNames = getCouponProducts(row.original);

                return (
                    <div className="min-w-[160px]">
                        <p className="line-clamp-2 text-[10px] font-medium leading-5 text-slate-600">
                            {row.original.tableProducts}
                        </p>
                        <p className="mt-1 text-[9px] font-semibold text-[#B89559]">
                            {productNames.length} product(s)
                        </p>
                    </div>
                );
            },
        },
        {
            id: "discount",
            accessorKey: "tableDiscount",
            header: "DISCOUNT",
            size: 115,
            cell: ({ row }) => (
                <div>
                    <p className="whitespace-nowrap text-xs font-bold text-[#51232D]">
                        {row.original.tableDiscount}
                    </p>
                    <p className="mt-1 text-[9px] capitalize text-slate-400">
                        {row.original.discount_type || "—"}
                    </p>
                </div>
            ),
        },
        {
            id: "payment",
            accessorKey: "tablePaymentMethods",
            header: "PAYMENT METHODS",
            size: 180,
            cell: ({ getValue }) => (
                <span className="line-clamp-2 min-w-[130px] text-[10px] leading-5 text-slate-600">
                    {getValue() || "—"}
                </span>
            ),
        },
        {
            id: "validity",
            accessorKey: "tableValidity",
            header: "VALIDITY",
            size: 185,
            cell: ({ getValue }) => (
                <span className="whitespace-nowrap text-[10px] text-slate-500">
                    {getValue()}
                </span>
            ),
        },
        {
            id: "usage",
            accessorKey: "tableUsage",
            header: "USAGE",
            size: 115,
            cell: ({ getValue }) => (
                <span className="whitespace-nowrap text-[10px] font-semibold text-slate-600">
                    {getValue()}
                </span>
            ),
        },
        {
            id: "status",
            accessorKey: "tableStatus",
            header: "STATUS",
            size: 120,
            cell: ({ getValue }) => (
                <StatusBadge status={getValue()} />
            ),
        },
        {
            id: "actions",
            header: "ACTIONS",
            enableSorting: false,
            size: 115,
            cell: ({ row }) => {
                const coupon = row.original;
                const id = String(coupon._id || coupon.id || "");
                const busy = actionId === id;

                return (
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={() => openEditModal(coupon)}
                            title="Edit coupon"
                            disabled={busy}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-[#F8F5EF] hover:text-[#51232D] disabled:opacity-50"
                        >
                            <Pencil size={14} />
                        </button>

                        <button
                            type="button"
                            onClick={() => toggleCouponStatus(coupon)}
                            title={
                                coupon.status === "active"
                                    ? "Deactivate coupon"
                                    : "Activate coupon"
                            }
                            disabled={busy}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-amber-50 hover:text-amber-600 disabled:opacity-50"
                        >
                            {busy ? (
                                <Loader2
                                    size={14}
                                    className="animate-spin"
                                />
                            ) : coupon.status === "active" ? (
                                <XCircle size={14} />
                            ) : (
                                <CheckCircle2 size={14} />
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={() => deleteCoupon(coupon)}
                            title="Delete coupon"
                            disabled={busy}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                );
            },
        },
    ], [
        actionId,
        copyCouponCode,
        openEditModal,
        toggleCouponStatus,
        deleteCoupon,
    ]);

    const exportColumns = useMemo(() => [
        { key: "tableCode", label: "Coupon Code" },
        { key: "tableTitle", label: "Title" },
        { key: "tableProducts", label: "Products" },
        { key: "tableDiscount", label: "Discount" },
        { key: "tablePaymentMethods", label: "Payment Methods" },
        { key: "tableValidity", label: "Validity" },
        { key: "tableUsage", label: "Usage" },
        { key: "tableStatus", label: "Status" },
    ], []);

    const filterOptions = useMemo(() => [
        { label: "All Status", value: "all" },
        { label: "Active", value: "ACTIVE" },
        { label: "Inactive", value: "INACTIVE" },
        { label: "Expired", value: "EXPIRED" },
        { label: "Upcoming", value: "UPCOMING" },
    ], []);

    const statCards = [
        {
            label: "Total Coupons",
            value: stats.total,
            icon: TicketPercent,
            color: "text-[#51232D]",
            background: "bg-[#F8F5EF]",
            border: "border-[#DCC18F]/50",
        },
        {
            label: "Active Coupons",
            value: stats.active,
            icon: CheckCircle2,
            color: "text-emerald-600",
            background: "bg-emerald-50",
            border: "border-emerald-100",
        },
        {
            label: "Inactive Coupons",
            value: stats.inactive,
            icon: XCircle,
            color: "text-slate-600",
            background: "bg-slate-100",
            border: "border-slate-200",
        },
        {
            label: "Expired Coupons",
            value: stats.expired,
            icon: Clock3,
            color: "text-red-600",
            background: "bg-red-50",
            border: "border-red-100",
        },
    ];

    return (
        <div className="w-full min-w-0 space-y-4 sm:space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8F5EF] text-[#51232D]">
                        <TicketPercent size={19} />
                    </div>

                    <div className="min-w-0">
                        <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                            Coupon Management
                        </h1>
                        <p className="mt-0.5 text-[11px] leading-5 text-slate-500 sm:text-xs">
                            Create and manage product-specific discount coupons.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                        type="button"
                        onClick={() => fetchCoupons()}
                        disabled={loading}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 transition hover:border-[#B89559] hover:bg-[#F8F5EF] hover:text-[#51232D] disabled:opacity-50"
                    >
                        <RefreshCw
                            size={14}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#51232D] px-4 text-xs font-bold text-white transition hover:bg-[#3e1922]"
                    >
                        <Plus size={15} />
                        Create Coupon
                    </button>
                </div>
            </div>

            {error && (
                <div className="flex items-start justify-between gap-3 rounded-xl border border-red-100 bg-red-50 px-3.5 py-3 text-xs text-red-600">
                    <span className="flex items-start gap-2">
                        <AlertCircle
                            size={15}
                            className="mt-0.5 shrink-0"
                        />
                        <span className="break-words">{error}</span>
                    </span>

                    <button
                        type="button"
                        onClick={() => setError("")}
                        className="shrink-0 rounded-md p-1 hover:bg-red-100"
                    >
                        <X size={14} />
                    </button>
                </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
                {statCards.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.label}
                            className="group flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:gap-3 sm:p-4"
                        >
                            <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${item.border} ${item.background} ${item.color} sm:h-10 sm:w-10`}
                            >
                                <Icon size={17} />
                            </div>

                            <div className="min-w-0">
                                <p className="truncate text-[9px] font-medium text-slate-500 sm:text-[11px]">
                                    {item.label}
                                </p>
                                <p className="mt-0.5 text-lg font-bold leading-tight text-slate-900 sm:text-xl">
                                    {item.value.toLocaleString("en-IN")}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {productsLoading && (
                <div className="flex items-center gap-2 rounded-lg border border-[#DCC18F]/50 bg-[#F8F5EF] px-3 py-2.5 text-[10px] font-medium text-[#51232D]">
                    <Loader2
                        size={13}
                        className="animate-spin"
                    />
                    Loading products for coupon assignment...
                </div>
            )}

            <div className="w-full min-w-0">
                <DataTable
                    title="All Coupons"
                    description="Manage coupon codes, assigned products, discounts and validity."
                    columns={columns}
                    data={tableData}
                    loading={loading}
                    filterOptions={filterOptions}
                    filterKey="tableStatus"
                    searchPlaceholder="Search coupon code, title, products..."
                    emptyMessage="No coupons found. Create your first coupon."
                    pageSizeOptions={[10, 25, 50, 100]}
                    defaultPageSize={10}
                    exportFileName="tranzift-coupons"
                    exportColumns={exportColumns}
                    onRefresh={fetchCoupons}
                />
            </div>

            <CouponModal
                open={modalOpen}
                coupon={selectedCoupon}
                products={products}
                saving={saving}
                onClose={closeModal}
                onSubmit={saveCoupon}
            />
        </div>
    );
}
