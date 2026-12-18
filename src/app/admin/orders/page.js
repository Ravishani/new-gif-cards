
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    ShoppingBag,
    Package,
    CheckCircle2,
    Clock3,
    RotateCcw,
    Eye,
    AlertCircle,
    XCircle,
    UserRound,
    Mail,
    Phone,
    MapPin,
    CreditCard,
    CalendarDays,
    Hash,
    X,
    Loader2,
    Gift,
    RefreshCw,
} from "lucide-react";
import DataTable from "../DataTable";

const API_URL = (() => {
    const url = (
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
    ).replace(/\/+$/, "");

    return url.endsWith("/api") ? url : `${url}/api`;
})();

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
        console.error("Admin token reading error:", error);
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

function getRows(result) {
    if (Array.isArray(result)) return result;
    if (Array.isArray(result?.data)) return result.data;
    if (Array.isArray(result?.data?.orders)) return result.data.orders;
    if (Array.isArray(result?.orders)) return result.orders;
    if (Array.isArray(result?.data?.data)) return result.data.data;

    return [];
}

function getOrderId(order) {
    return order?.order_id || order?.orderId || order?._id || order?.id || "";
}

function getOrderMongoId(order) {
    return order?._id || order?.id || "";
}

function getOrderStatus(order) {
    return String(order?.status || "PENDING").toUpperCase();
}

function getPaymentStatus(order) {
    return String(
        order?.payment_status || order?.paymentStatus || "PENDING"
    ).toUpperCase();
}

function getItems(order) {
    return Array.isArray(order?.items) ? order.items : [];
}

function getItemNames(order) {
    const items = getItems(order);

    if (!items.length) return "No items";

    const names = items
        .map((item) => item?.product_name || item?.productName || item?.name)
        .filter(Boolean);

    if (!names.length) return `${items.length} item(s)`;

    return names.length > 2
        ? `${names.slice(0, 2).join(", ")} +${names.length - 2} more`
        : names.join(", ");
}

function getQuantity(order) {
    return getItems(order).reduce(
        (total, item) => total + Number(item?.quantity || 1),
        0
    );
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function formatPrice(value) {
    const number = Number(value || 0);

    if (!Number.isFinite(number)) return "0.00";

    return number.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

function getCurrency(order) {
    const currency = order?.currency || order?.link_currency || "INR";
    return currency === "INR" ? "₹" : currency;
}

function getCustomer(order) {
    return (
        order?.customer ||
        order?.user ||
        order?.buyer ||
        order?.customer_details ||
        order?.user_details ||
        {}
    );
}

function getCustomerName(order) {
    const customer = getCustomer(order);

    return (
        order?.customer_name ||
        order?.customerName ||
        customer?.name ||
        customer?.full_name ||
        customer?.fullName ||
        customer?.username ||
        "—"
    );
}

function getCustomerEmail(order) {
    const customer = getCustomer(order);

    return (
        order?.customer_email ||
        order?.customerEmail ||
        customer?.email ||
        order?.email ||
        "—"
    );
}

function getCustomerPhone(order) {
    const customer = getCustomer(order);

    return (
        order?.mobile ||
        order?.phone ||
        order?.customer_mobile ||
        customer?.mobile ||
        customer?.phone ||
        customer?.contact ||
        "—"
    );
}

function getAddress(order) {
    const address =
        order?.shipping_address ||
        order?.address ||
        order?.delivery_address;

    if (typeof address === "string") return address;

    if (address && typeof address === "object") {
        return [
            address.name,
            address.address,
            address.address_line_1,
            address.address_line_2,
            address.city,
            address.state,
            address.pincode || address.zip,
            address.country,
        ].filter(Boolean).join(", ");
    }

    return "—";
}

function normalizeOrderResponse(result) {
    const data = result?.data || result;
    const order = data?.order || data?.data?.order || data;

    if (!order || typeof order !== "object" || Array.isArray(order)) {
        throw new Error("Order details not found.");
    }

    const customer =
        data?.customer ||
        data?.user ||
        order?.customer ||
        order?.user ||
        order?.buyer ||
        null;

    return {
        ...order,
        customer,
        user: customer,
        transaction: data?.transaction || order?.transaction || null,
    };
}

function StatusBadge({ status }) {
    const value = String(status || "PENDING").toUpperCase();

    const successValues = [
        "PAID",
        "SUCCESS",
        "COMPLETED",
        "COMPLETE",
        "DELIVERED",
        "ACTIVE",
    ];

    const warningValues = [
        "PENDING",
        "PROCESSING",
        "INITIATED",
        "CREATED",
    ];

    const dangerValues = [
        "FAILED",
        "CANCELLED",
        "CANCELED",
        "REJECTED",
        "REFUNDED",
    ];

    let style = "border-slate-200 bg-slate-100 text-slate-600";
    let dot = "bg-slate-400";

    if (successValues.includes(value)) {
        style = "border-emerald-100 bg-emerald-50 text-emerald-700";
        dot = "bg-emerald-500";
    } else if (warningValues.includes(value)) {
        style = "border-amber-100 bg-amber-50 text-amber-700";
        dot = "bg-amber-500";
    } else if (dangerValues.includes(value)) {
        style = "border-red-100 bg-red-50 text-red-700";
        dot = "bg-red-500";
    }

    return (
        <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold ${style}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
            {value.replaceAll("_", " ")}
        </span>
    );
}

function DetailItem({ label, value, icon: Icon }) {
    return (
        <div className="min-w-0 rounded-lg border border-slate-100 bg-white p-3">
            <div className="flex items-center gap-2 text-slate-400">
                {Icon && <Icon size={13} />}
                <span className="text-[9px] font-bold uppercase tracking-wider">
                    {label}
                </span>
            </div>
            <p className="mt-1.5 break-words text-xs font-semibold text-slate-800">
                {value || "—"}
            </p>
        </div>
    );
}

function OrderDetailsModal({
    order,
    loading,
    error,
    checkingStatus,
    statusMessage,
    statusError,
    onCheckStatus,
    onClose,
}) {
    useEffect(() => {
        if (!order && !loading && !error) return;

        const handleKeyDown = (event) => {
            if (event.key === "Escape") onClose();
        };

        document.addEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "";
        };
    }, [order, loading, error, onClose]);

    if (!order && !loading && !error) return null;

    const items = getItems(order || {});
    const customer = getCustomer(order || {});
    const currency = getCurrency(order || {});
    const total = order?.total ?? order?.subtotal ?? order?.amount ?? 0;
    const transaction = order?.transaction || {};

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-[#F8F5EF] shadow-2xl">
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#DCC18F]/40 bg-white px-4 py-4 sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8F5EF] text-[#51232D]">
                            <ShoppingBag size={19} />
                        </div>
                        <div className="min-w-0">
                            <h2 className="text-sm font-bold text-[#51232D] sm:text-base">
                                Order Details
                            </h2>
                            <p className="mt-0.5 truncate text-[10px] text-slate-400">
                                {getOrderId(order || {}) || "Order information"}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                    >
                        <X size={17} />
                    </button>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
                    {loading ? (
                        <div className="flex min-h-[250px] flex-col items-center justify-center gap-3">
                            <Loader2 size={30} className="animate-spin text-[#B89559]" />
                            <p className="text-xs font-medium text-slate-500">
                                Loading order details...
                            </p>
                        </div>
                    ) : error ? (
                        <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 text-center">
                            <AlertCircle size={32} className="text-red-500" />
                            <p className="text-xs font-semibold text-red-600">{error}</p>
                            <button
                                type="button"
                                onClick={onClose}
                                className="rounded-lg bg-[#51232D] px-4 py-2 text-xs font-semibold text-white"
                            >
                                Close
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            <div className="flex flex-col gap-3 rounded-xl border border-[#DCC18F]/50 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        Woohoo Order Status Verification
                                    </p>
                                    <p className="mt-1 text-[10px] text-slate-500">
                                        Check the latest order status from Woohoo.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => onCheckStatus(order)}
                                    disabled={checkingStatus || !getOrderMongoId(order)}
                                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#51232D] px-4 text-xs font-bold text-white transition hover:bg-[#3e1922] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {checkingStatus ? (
                                        <Loader2 size={14} className="animate-spin" />
                                    ) : (
                                        <RefreshCw size={14} />
                                    )}
                                    {checkingStatus ? "Checking Status..." : "Check Order Status"}
                                </button>
                            </div>

                            {statusMessage && (
                                <div className="flex items-start gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-[11px] font-medium text-emerald-700">
                                    <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
                                    <span>{statusMessage}</span>
                                </div>
                            )}

                            {statusError && (
                                <div className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-[11px] font-medium text-red-600">
                                    <AlertCircle size={14} className="mt-0.5 shrink-0" />
                                    <span className="break-words">{statusError}</span>
                                </div>
                            )}

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <DetailItem label="Order ID" value={getOrderId(order)} icon={Hash} />
                                <div className="rounded-lg border border-slate-100 bg-white p-3">
                                    <p className="mb-2 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                        Payment Status
                                    </p>
                                    <StatusBadge status={getPaymentStatus(order)} />
                                </div>
                                <div className="rounded-lg border border-slate-100 bg-white p-3">
                                    <p className="mb-2 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                        Order Status
                                    </p>
                                    <StatusBadge status={getOrderStatus(order)} />
                                </div>
                            </div>

                            <section>
                                <h3 className="mb-3 flex items-center gap-2 text-xs font-bold text-[#51232D]">
                                    <UserRound size={15} />
                                    Customer Information
                                </h3>

                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    <DetailItem label="Customer Name" value={getCustomerName(order)} icon={UserRound} />
                                    <DetailItem label="Email Address" value={getCustomerEmail(order)} icon={Mail} />
                                    <DetailItem label="Mobile Number" value={getCustomerPhone(order)} icon={Phone} />
                                    <DetailItem
                                        label="Customer ID"
                                        value={customer?._id || order?.user_id || order?.customer_id || "—"}
                                        icon={Hash}
                                    />
                                </div>
                            </section>

                            <section>
                                <h3 className="mb-3 flex items-center gap-2 text-xs font-bold text-[#51232D]">
                                    <Package size={15} />
                                    Ordered Products
                                </h3>

                                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                                    {items.length ? (
                                        <div className="divide-y divide-slate-100">
                                            {items.map((item, index) => {
                                                const name =
                                                    item?.product_name ||
                                                    item?.productName ||
                                                    item?.name ||
                                                    `Product ${index + 1}`;

                                                const quantity = Number(item?.quantity || 1);
                                                const price = Number(
                                                    item?.price ??
                                                    item?.amount ??
                                                    item?.unit_price ??
                                                    0
                                                );

                                                const itemTotal = Number(
                                                    item?.line_total ??
                                                    item?.total ??
                                                    item?.subtotal ??
                                                    price * quantity
                                                );

                                                return (
                                                    <div
                                                        key={item?._id || item?.product_id || index}
                                                        className="flex items-center justify-between gap-3 p-3 sm:p-4"
                                                    >
                                                        <div className="flex min-w-0 items-start gap-3">
                                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F8F5EF] text-[#B89559]">
                                                                <Gift size={16} />
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="break-words text-xs font-bold text-slate-800">
                                                                    {name}
                                                                </p>
                                                                <p className="mt-1 text-[10px] text-slate-400">
                                                                    Qty: {quantity} × {currency} {formatPrice(price)}
                                                                </p>
                                                                {item?.recipient_email && (
                                                                    <p className="mt-1 break-all text-[10px] text-slate-500">
                                                                        Recipient: {item.recipient_email}
                                                                    </p>
                                                                )}
                                                                {item?.purchase_type && (
                                                                    <p className="mt-1 text-[10px] capitalize text-slate-500">
                                                                        Type: {item.purchase_type}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <p className="shrink-0 text-xs font-bold text-[#51232D]">
                                                            {currency} {formatPrice(itemTotal)}
                                                        </p>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <p className="p-5 text-center text-xs text-slate-400">
                                            No product items found.
                                        </p>
                                    )}
                                </div>
                            </section>

                            <section>
                                <h3 className="mb-3 flex items-center gap-2 text-xs font-bold text-[#51232D]">
                                    <CreditCard size={15} />
                                    Payment Information
                                </h3>

                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    <DetailItem label="Payment Method" value={String(order?.payment_method || "—").replaceAll("_", " ")} icon={CreditCard} />
                                    <DetailItem label="Razorpay Order ID" value={order?.razorpay_order_id || "—"} icon={Hash} />
                                    <DetailItem
                                        label="Razorpay Payment ID"
                                        value={order?.razorpay_payment_id || transaction?.razorpay_payment_id || transaction?.payment_id || "—"}
                                        icon={Hash}
                                    />
                                    <DetailItem label="Transaction ID" value={transaction?.transaction_id || "—"} icon={Hash} />
                                    <DetailItem label="Payment Currency" value={order?.razorpay_currency || order?.currency || "INR"} icon={CreditCard} />
                                    <DetailItem
                                        label="Payment Amount"
                                        value={`${getCurrency(order)} ${formatPrice(order?.total ?? 0)}`}
                                        icon={CreditCard}
                                    />
                                </div>
                            </section>

                            <section>
                                <h3 className="mb-3 flex items-center gap-2 text-xs font-bold text-[#51232D]">
                                    <Gift size={15} />
                                    Woohoo Fulfillment
                                </h3>

                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    <div className="rounded-lg border border-slate-100 bg-white p-3">
                                        <p className="mb-2 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                            Woohoo Status
                                        </p>
                                        <StatusBadge status={order?.woohoo_status || "PENDING"} />
                                    </div>
                                    <DetailItem
                                        label="Woohoo Reference"
                                        value={
                                            order?.woohoo_response?.refno ||
                                            order?.woohoo_response?.data?.refno ||
                                            order?.woohoo_request_payload?.refno ||
                                            "—"
                                        }
                                        icon={Hash}
                                    />
                                    <DetailItem
                                        label="Woohoo Order ID"
                                        value={
                                            order?.woohoo_response?.orderId ||
                                            order?.woohoo_response?.data?.orderId ||
                                            "—"
                                        }
                                        icon={Hash}
                                    />
                                </div>

                                {order?.woohoo_error && (
                                    <div className="mt-2 rounded-lg border border-red-100 bg-red-50 p-3">
                                        <p className="text-[9px] font-bold uppercase tracking-wider text-red-500">
                                            Woohoo Error
                                        </p>
                                        <p className="mt-1 break-words text-xs text-red-700">
                                            {order.woohoo_error}
                                        </p>
                                    </div>
                                )}

                                {order?.razorpay_error && (
                                    <div className="mt-2 rounded-lg border border-red-100 bg-red-50 p-3">
                                        <p className="text-[9px] font-bold uppercase tracking-wider text-red-500">
                                            Razorpay Error
                                        </p>
                                        <p className="mt-1 break-words text-xs text-red-700">
                                            {order.razorpay_error}
                                        </p>
                                    </div>
                                )}
                            </section>

                            <section>
                                <h3 className="mb-3 flex items-center gap-2 text-xs font-bold text-[#51232D]">
                                    <MapPin size={15} />
                                    Delivery Information
                                </h3>

                                <div className="rounded-lg border border-slate-100 bg-white p-3">
                                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                        Delivery / Shipping Address
                                    </p>
                                    <p className="mt-2 break-words text-xs leading-6 text-slate-700">
                                        {getAddress(order)}
                                    </p>

                                    {order?.recipient_email && (
                                        <p className="mt-2 break-all text-[11px] text-slate-500">
                                            Recipient Email: {order.recipient_email}
                                        </p>
                                    )}
                                </div>
                            </section>

                            <section>
                                <h3 className="mb-3 flex items-center gap-2 text-xs font-bold text-[#51232D]">
                                    <CalendarDays size={15} />
                                    Order Timeline
                                </h3>

                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    <DetailItem label="Order Date" value={formatDate(order?.createdAt)} icon={CalendarDays} />
                                    <DetailItem label="Last Updated" value={formatDate(order?.updatedAt)} icon={Clock3} />
                                </div>
                            </section>

                            <div className="rounded-xl border border-[#DCC18F]/50 bg-white p-4">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                            Order Total
                                        </p>
                                        <p className="mt-1 text-xl font-extrabold text-[#51232D]">
                                            {currency} {formatPrice(total)}
                                        </p>
                                    </div>
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F8F5EF] text-[#B89559]">
                                        <ShoppingBag size={20} />
                                    </div>
                                </div>
                            </div>

                            {order?.notes && (
                                <div className="rounded-lg border border-slate-200 bg-white p-3">
                                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                        Order Notes
                                    </p>
                                    <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-600">
                                        {order.notes}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="flex shrink-0 justify-end border-t border-slate-200 bg-white px-4 py-3 sm:px-6">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg bg-[#51232D] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3e1922]"
                    >
                        Close Details
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function OrdersPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedOrder, setSelectedOrder] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [detailsError, setDetailsError] = useState("");

    const [checkingStatus, setCheckingStatus] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const [statusError, setStatusError] = useState("");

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

    const fetchOrders = useCallback(async (showLoader = true) => {
        try {
            if (showLoader) {
                setLoading(true);
                setError("");
            }

            const response = await fetch(`${API_URL}/admin/orders`, {
                method: "GET",
                headers: getAuthHeaders(),
                cache: "no-store",
            });

            const result = await readResponse(response);

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    "Your admin session is invalid or expired. Please login again."
                );
            }

            if (
                !response.ok ||
                result.success === false ||
                result.status === false
            ) {
                throw new Error(result.message || "Unable to fetch orders.");
            }

            setOrders(getRows(result));
            return true;
        } catch (err) {
            console.error("Fetch Orders Error:", err);

            if (showLoader) {
                setOrders([]);
                setError(err.message || "Something went wrong.");
            }

            return false;
        } finally {
            if (showLoader) {
                setLoading(false);
            }
        }
    }, [getAuthHeaders]);

    const fetchOrderDetails = useCallback(async (id, showLoader = true) => {
        if (!id) return null;

        try {
            if (showLoader) {
                setSelectedOrder(null);
                setDetailsError("");
                setDetailsLoading(true);
            }

            const response = await fetch(
                `${API_URL}/admin/orders/${encodeURIComponent(id)}`,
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

            if (
                !response.ok ||
                result.success === false ||
                result.status === false
            ) {
                throw new Error(
                    result.message || "Unable to fetch order details."
                );
            }

            const updatedOrder = normalizeOrderResponse(result);

            setSelectedOrder(updatedOrder);

            return updatedOrder;
        } catch (err) {
            console.error("Order Details Error:", err);

            if (showLoader) {
                setDetailsError(err.message || "Unable to fetch order details.");
            } else {
                setStatusError(err.message || "Unable to refresh order details.");
            }

            return null;
        } finally {
            if (showLoader) {
                setDetailsLoading(false);
            }
        }
    }, [getAuthHeaders]);

    const checkOrderStatus = useCallback(async (order) => {
        const orderId = getOrderMongoId(order);

        if (!orderId) {
            setStatusError("Order ID not found.");
            return;
        }

        if (checkingStatus) return;

        try {
            setCheckingStatus(true);
            setStatusMessage("");
            setStatusError("");

            const response = await fetch(
                `${API_URL}/admin/orders/${encodeURIComponent(orderId)}/check-status`,
                {
                    method: "POST",
                    headers: {
                        ...getAuthHeaders(),
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({}),
                    cache: "no-store",
                }
            );

            const result = await readResponse(response);

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    "Admin session invalid or expired. Please login again."
                );
            }

            if (!response.ok || result?.success === false) {
                throw new Error(
                    result?.message || "Unable to check order status."
                );
            }

            const responseData = result?.data || {};
            const responseOrder =
                responseData?.order ||
                responseData?.data?.order ||
                null;

            if (responseOrder && typeof responseOrder === "object") {
                setSelectedOrder((previous) => ({
                    ...previous,
                    ...responseOrder,
                    customer:
                        responseOrder.customer ||
                        previous?.customer ||
                        previous?.user ||
                        null,
                    user:
                        responseOrder.user ||
                        previous?.user ||
                        previous?.customer ||
                        null,
                }));
            }

            setStatusMessage(
                result?.message || "Order status checked successfully."
            );

            await fetchOrders(false);

            const updatedOrder = await fetchOrderDetails(orderId, false);

            if (!updatedOrder) {
                if (!responseOrder) {
                    setStatusError(
                        "Status check completed, but order details could not be refreshed."
                    );
                }
            }
        } catch (err) {
            console.error("Check Order Status Error:", err);

            setStatusError(
                err.message || "Unable to check order status."
            );
        } finally {
            setCheckingStatus(false);
        }
    }, [getAuthHeaders, fetchOrders, fetchOrderDetails, checkingStatus]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const closeDetails = useCallback(() => {
        setSelectedOrder(null);
        setDetailsLoading(false);
        setDetailsError("");
        setStatusMessage("");
        setStatusError("");
        setCheckingStatus(false);
    }, []);

    const stats = useMemo(() => ({
        total: orders.length,
        paid: orders.filter(
            (order) => getPaymentStatus(order) === "PAID"
        ).length,
        processing: orders.filter(
            (order) => getOrderStatus(order) === "PROCESSING"
        ).length,
        completed: orders.filter((order) =>
            ["COMPLETED", "COMPLETE", "DELIVERED"].includes(
                getOrderStatus(order)
            )
        ).length,
    }), [orders]);

    const tableData = useMemo(() => {
        return orders.map((order, index) => ({
            ...order,
            _tableId: getOrderMongoId(order) || index,
            tableOrderId: getOrderId(order),
            tableItems: getItemNames(order),
            tableQuantity: getQuantity(order),
            tableTotal: order?.total ?? order?.subtotal ?? order?.amount ?? 0,
            tableCurrency: getCurrency(order),
            tablePaymentStatus: getPaymentStatus(order),
            tableOrderStatus: getOrderStatus(order),
            tablePaymentMethod: order?.payment_method || "—",
            tableDate: order?.createdAt,
        }));
    }, [orders]);

    const columns = useMemo(() => [
        {
            id: "order",
            accessorKey: "tableOrderId",
            header: "ORDER ID",
            size: 190,
            cell: ({ row }) => {
                const order = row.original;

                return (
                    <div className="min-w-[150px]">
                        <p className="whitespace-nowrap text-xs font-bold text-[#51232D]">
                            {order.tableOrderId || "—"}
                        </p>
                        <p className="mt-1 text-[9px] text-slate-400">
                            {order.tableQuantity} item(s)
                        </p>
                    </div>
                );
            },
        },
        {
            id: "items",
            accessorKey: "tableItems",
            header: "PRODUCTS",
            size: 250,
            cell: ({ getValue }) => (
                <span className="line-clamp-2 min-w-[170px] text-[10px] font-medium leading-5 text-slate-600">
                    {getValue() || "No items"}
                </span>
            ),
        },
        {
            id: "amount",
            accessorKey: "tableTotal",
            header: "TOTAL AMOUNT",
            size: 140,
            cell: ({ row }) => (
                <span className="whitespace-nowrap text-xs font-bold text-slate-800">
                    {row.original.tableCurrency} {formatPrice(row.original.tableTotal)}
                </span>
            ),
        },
        {
            id: "paymentMethod",
            accessorKey: "tablePaymentMethod",
            header: "PAYMENT METHOD",
            size: 140,
            cell: ({ getValue }) => (
                <span className="whitespace-nowrap text-[10px] font-semibold capitalize text-slate-600">
                    {String(getValue() || "—").replaceAll("_", " ")}
                </span>
            ),
        },
        {
            id: "paymentStatus",
            accessorKey: "tablePaymentStatus",
            header: "PAYMENT",
            size: 125,
            cell: ({ getValue }) => <StatusBadge status={getValue()} />,
        },
        {
            id: "orderStatus",
            accessorKey: "tableOrderStatus",
            header: "ORDER STATUS",
            size: 135,
            cell: ({ getValue }) => <StatusBadge status={getValue()} />,
        },
        {
            id: "date",
            accessorKey: "tableDate",
            header: "ORDER DATE",
            size: 165,
            cell: ({ getValue }) => (
                <span className="whitespace-nowrap text-[10px] text-slate-500">
                    {formatDate(getValue())}
                </span>
            ),
        },
        {
            id: "action",
            header: "ACTION",
            enableSorting: false,
            size: 90,
            cell: ({ row }) => {
                const id = getOrderMongoId(row.original);

                return id ? (
                    <button
                        type="button"
                        onClick={() => fetchOrderDetails(id)}
                        title="View order details"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-[#F8F5EF] hover:text-[#51232D]"
                    >
                        <Eye size={15} />
                    </button>
                ) : (
                    <span className="text-xs text-slate-400">—</span>
                );
            },
        },
    ], [fetchOrderDetails]);

    const exportColumns = useMemo(() => [
        { key: "tableOrderId", label: "Order ID" },
        { key: "tableItems", label: "Products" },
        { key: "tableQuantity", label: "Quantity" },
        { key: "tableTotal", label: "Total Amount" },
        { key: "tablePaymentMethod", label: "Payment Method" },
        { key: "tablePaymentStatus", label: "Payment Status" },
        { key: "tableOrderStatus", label: "Order Status" },
        { key: "tableDate", label: "Order Date" },
    ], []);

    const filterOptions = useMemo(() => [
        { label: "All Order Status", value: "all" },
        { label: "Pending", value: "PENDING" },
        { label: "Processing", value: "PROCESSING" },
        { label: "Completed", value: "COMPLETED" },
        { label: "Delivered", value: "DELIVERED" },
        { label: "Cancelled", value: "CANCELLED" },
        { label: "Failed", value: "FAILED" },
    ], []);

    const statCards = [
        {
            label: "Total Orders",
            value: stats.total,
            icon: ShoppingBag,
            color: "text-slate-700",
            background: "bg-slate-100",
            border: "border-slate-200",
        },
        {
            label: "Paid Orders",
            value: stats.paid,
            icon: CheckCircle2,
            color: "text-emerald-600",
            background: "bg-emerald-50",
            border: "border-emerald-100",
        },
        {
            label: "Processing Orders",
            value: stats.processing,
            icon: Clock3,
            color: "text-amber-600",
            background: "bg-amber-50",
            border: "border-amber-100",
        },
        {
            label: "Completed Orders",
            value: stats.completed,
            icon: Package,
            color: "text-[#51232D]",
            background: "bg-[#F8F5EF]",
            border: "border-[#DCC18F]/50",
        },
    ];

    return (
        <div className="w-full min-w-0 space-y-4 sm:space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8F5EF] text-[#51232D]">
                        <ShoppingBag size={19} />
                    </div>
                    <div className="min-w-0">
                        <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                            Order Management
                        </h1>
                        <p className="mt-0.5 text-[11px] leading-5 text-slate-500 sm:text-xs">
                            View and manage customer orders, payment status and order details.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => fetchOrders()}
                    disabled={loading}
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 transition hover:border-[#B89559] hover:bg-[#F8F5EF] hover:text-[#51232D] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                    <RotateCcw size={14} className={loading ? "animate-spin" : ""} />
                    Refresh Orders
                </button>
            </div>

            {error && (
                <div className="flex min-w-0 items-start justify-between gap-3 rounded-xl border border-red-100 bg-red-50 px-3.5 py-3 text-xs text-red-600">
                    <span className="flex min-w-0 items-start gap-2">
                        <AlertCircle size={15} className="mt-0.5 shrink-0" />
                        <span className="break-words">{error}</span>
                    </span>
                    <button
                        type="button"
                        onClick={() => setError("")}
                        className="shrink-0 rounded-md p-1 hover:bg-red-100"
                    >
                        <XCircle size={14} />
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
                            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${item.border} ${item.background} ${item.color} sm:h-10 sm:w-10`}>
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

            <div className="w-full min-w-0">
                <DataTable
                    title="All Orders"
                    description="Manage customer orders and track payment and fulfillment status."
                    columns={columns}
                    data={tableData}
                    loading={loading}
                    filterOptions={filterOptions}
                    filterKey="tableOrderStatus"
                    searchPlaceholder="Search order ID, product, payment..."
                    emptyMessage="No orders found."
                    pageSizeOptions={[10, 25, 50, 100]}
                    defaultPageSize={10}
                    exportFileName="tranzift-orders"
                    exportColumns={exportColumns}
                    onRefresh={fetchOrders}
                />
            </div>

            <OrderDetailsModal
                order={selectedOrder}
                loading={detailsLoading}
                error={detailsError}
                checkingStatus={checkingStatus}
                statusMessage={statusMessage}
                statusError={statusError}
                onCheckStatus={checkOrderStatus}
                onClose={closeDetails}
            />
        </div>
    );
}
