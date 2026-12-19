
"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
    Gift,
    ChevronRight,
    ArrowLeft,
    Eye,
    EyeOff,
    ShieldCheck,
    CreditCard,
    CheckCircle2,
    AlertCircle,
    Wallet,
    Loader2,
    RefreshCw
} from "lucide-react";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
)
    .replace(/\/+$/, "")
    .replace(/\/api$/i, "");

const API_URL = `${API_BASE}/api`;

export default function CheckBalancePage() {
    const [cardNumber, setCardNumber] = useState("");
    const [pin, setPin] = useState("");
    const [showPin, setShowPin] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [result, setResult] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setResult(null);

        const cleanCard = cardNumber.trim();
        const cleanPin = pin.trim();

        if (!cleanCard) {
            setError("Please enter your gift card number.");
            return;
        }

        if (cleanCard.length < 14) {
            setError(
                "Gift Card / Voucher Number must be at least 14 characters."
            );
            return;
        }

        try {
            setLoading(true);

            const requestPayload = {
                cardNumber: cleanCard
            };

            if (cleanPin) {
                requestPayload.pin = cleanPin;
            }

            console.log("========== BALANCE API REQUEST ==========");
            console.log("API URL:", `${API_URL}/woohoo/balance`);
            console.log("METHOD: POST");
            console.log("CARD NUMBER: [HIDDEN]");
            console.log("PIN PROVIDED:", Boolean(cleanPin));

            const response = await fetch(
                `${API_URL}/woohoo/balance`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json"
                    },
                    credentials: "include",
                    cache: "no-store",
                    body: JSON.stringify(requestPayload)
                }
            );

            const data = await response.json().catch(() => null);

            console.log("========== BALANCE API RESPONSE ==========");
            console.log("HTTP STATUS:", response.status);
            console.log("RESPONSE:", data);

            if (
                !response.ok ||
                data?.success === false ||
                data?.status === false
            ) {
                throw new Error(
                    data?.message ||
                    data?.data?.message ||
                    data?.error ||
                    "Unable to check card balance."
                );
            }

            const balanceData =
                data?.data?.data ||
                data?.data?.result ||
                data?.data ||
                data?.result ||
                data;

            if (
                !balanceData ||
                typeof balanceData !== "object" ||
                Array.isArray(balanceData)
            ) {
                throw new Error(
                    "Invalid balance response received."
                );
            }

            console.log("PARSED BALANCE DATA:", balanceData);

            setResult(balanceData);

        } catch (err) {
            console.error("CHECK BALANCE ERROR:", err);

            setError(
                err.message ||
                "Something went wrong. Please try again."
            );

        } finally {
            setLoading(false);
            console.log("========== BALANCE API COMPLETED ==========");
        }
    };

    const resetForm = () => {
        setCardNumber("");
        setPin("");
        setShowPin(false);
        setResult(null);
        setError("");
    };

    const formatLabel = (key) => {
        return key
            .replace(/([A-Z])/g, " $1")
            .replace(/[_-]/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .replace(/\b\w/g, (char) => char.toUpperCase());
    };

    const ignoredFields = [
        "cardnumber",
        "card_number",
        "cardno",
        "pin",
        "giftcode",
        "gift_code",
        "securitycode",
        "security_code",
        "cardpin",
        "card_pin"
    ];

    const formatResult = (value) => {
        if (!value || typeof value !== "object") {
            return [];
        }

        return Object.entries(value).filter(([key, val]) => {
            const normalizedKey = key
                .toLowerCase()
                .replace(/[\s-]/g, "_");

            return (
                !ignoredFields.includes(normalizedKey) &&
                val !== null &&
                val !== undefined &&
                typeof val !== "object"
            );
        });
    };

    const resultFields = result
        ? formatResult(result)
        : [];

    const formatValue = (value) => {
        if (typeof value === "boolean") {
            return value ? "Yes" : "No";
        }

        return String(value);
    };

    const currencySymbol = result?.currency?.symbol || "";
    const currencyCode = result?.currency?.code || "";

    const formattedExpiry = result?.expiry
        ? new Date(result.expiry).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        })
        : null;

    const displayFields = [
        {
            label: "Card Number",
            value: result?.cardNumber
        },
        {
            label: "Card Status",
            value: result?.status
        },
        {
            label: "Expiry Date",
            value: formattedExpiry
        },
        {
            label: "Currency",
            value: currencyCode
        },
        {
            label: "Design Code",
            value: result?.additionalTxnFields?.designCode
        },
        {
            label: "Response Code",
            value: result?.additionalTxnFields?.responseCode
        },
        ...resultFields
            .filter(([key]) =>
                ![
                    "balance",
                    "expiry",
                    "status",
                    "cardnumber",
                    "card_number"
                ].includes(key.toLowerCase().replace(/[\s-]/g, "_"))
            )
            .map(([key, value]) => ({
                label: formatLabel(key),
                value: formatValue(value)
            }))
    ].filter((field) =>
        field.value !== undefined &&
        field.value !== null &&
        field.value !== ""
    );

    return (
        <div className="w-full">

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="mb-1 text-[9px] font-bold uppercase tracking-[1.8px] text-[#b89559]">
                        Gift Card Services
                    </p>

                    <h1 className="text-[25px] font-extrabold tracking-tight text-[#292126] sm:text-[29px]">
                        Check Balance
                    </h1>

                    <p className="mt-1 text-[11px] text-[#918581]">
                        Check your gift card or voucher balance.
                    </p>
                </div>

                <Link
                    href="/profile/my-cards"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#eee8df] bg-white px-3.5 py-2 text-[10px] font-semibold text-[#51232d] transition hover:bg-[#f8f5ef]"
                >
                    <Gift size={13} />
                    My Gift Cards
                </Link>
            </div>

            <Link
                href="/profile/my-cards"
                className="mb-5 inline-flex items-center gap-2 text-[11px] font-semibold text-[#766a68] transition hover:text-[#51232d]"
            >
                <ArrowLeft size={15} />
                Back to My Gift Cards
            </Link>

            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">

                <section className="rounded-xl border border-[#eee8df] bg-white p-5 shadow-[0_4px_20px_rgba(45,25,25,0.03)] sm:p-7">

                    <div className="mb-6 flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f0e8d9] text-[#8e6936]">
                            <Wallet size={19} />
                        </div>

                        <div>
                            <h2 className="text-[14px] font-bold text-[#392b2d]">
                                Enter Card Details
                            </h2>

                            <p className="mt-1 max-w-[550px] text-[11px] leading-5 text-[#918581]">
                                Enter your gift card number and optional security PIN
                                to check the available balance.
                            </p>
                        </div>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >

                        <div>
                            <label
                                htmlFor="cardNumber"
                                className="mb-2 block text-[11px] font-bold text-[#514447]"
                            >
                                Gift Card / Voucher Number
                            </label>

                            <div className="relative">
                                <CreditCard
                                    size={16}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a69a96]"
                                />

                                <input
                                    id="cardNumber"
                                    name="cardNumber"
                                    type="text"
                                    autoComplete="off"
                                    value={cardNumber}
                                    onChange={(e) => {
                                        setCardNumber(e.target.value);
                                        setError("");
                                        setResult(null);
                                    }}
                                    placeholder="Enter your card number"
                                    disabled={loading}
                                    className="h-11 w-full rounded-lg border border-[#e9e1d8] bg-[#fffefc] pl-10 pr-3 text-[12px] text-[#392b2d] outline-none transition placeholder:text-[#b4aaa4] focus:border-[#b89559] focus:ring-2 focus:ring-[#b89559]/10 disabled:opacity-60"
                                />
                            </div>

                            <p className="mt-1.5 text-[10px] text-[#a49a96]">
                                Enter the complete card or voucher number.
                            </p>
                        </div>

                        <div>
                            <label
                                htmlFor="cardPin"
                                className="mb-2 block text-[11px] font-bold text-[#514447]"
                            >
                                PIN / Gift Code (Optional)
                            </label>

                            <div className="relative">
                                <input
                                    id="cardPin"
                                    name="cardPin"
                                    type={showPin ? "text" : "password"}
                                    autoComplete="off"
                                    value={pin}
                                    onChange={(e) => {
                                        setPin(e.target.value);
                                        setError("");
                                        setResult(null);
                                    }}
                                    placeholder="Enter your PIN if required"
                                    disabled={loading}
                                    className="h-11 w-full rounded-lg border border-[#e9e1d8] bg-[#fffefc] px-3 pr-11 text-[12px] text-[#392b2d] outline-none transition placeholder:text-[#b4aaa4] focus:border-[#b89559] focus:ring-2 focus:ring-[#b89559]/10 disabled:opacity-60"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPin(!showPin)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#958782] transition hover:text-[#51232d]"
                                    aria-label={
                                        showPin ? "Hide PIN" : "Show PIN"
                                    }
                                >
                                    {showPin ? (
                                        <EyeOff size={16} />
                                    ) : (
                                        <Eye size={16} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-3 text-[11px] leading-5 text-red-700">
                                <AlertCircle
                                    size={15}
                                    className="mt-0.5 shrink-0"
                                />

                                <span>{error}</span>
                            </div>
                        )}

                        <div className="flex flex-wrap items-center gap-3 pt-1">

                            <button
                                type="submit"
                                disabled={loading}
                                className="inline-flex h-10 min-w-[155px] items-center justify-center gap-2 rounded-lg bg-[#51232d] px-5 text-[11px] font-bold text-white shadow-sm transition hover:bg-[#3d1922] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? (
                                    <>
                                        <Loader2
                                            size={14}
                                            className="animate-spin"
                                        />
                                        Checking...
                                    </>
                                ) : (
                                    <>
                                        <Wallet size={14} />
                                        Check Balance
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={resetForm}
                                disabled={loading}
                                className="h-10 rounded-lg border border-[#e9e1d8] px-5 text-[11px] font-semibold text-[#716568] transition hover:bg-[#fbf9f5] disabled:opacity-50"
                            >
                                <span className="inline-flex items-center gap-1.5">
                                    <RefreshCw size={12} />
                                    Reset
                                </span>
                            </button>
                        </div>

                    </form>

                    {result && (
                        <div className="mt-7 rounded-xl border border-[#ddebdc] bg-[#f7fbf6] p-4 sm:p-5">

                            <div className="mb-4 flex items-center gap-2">
                                <CheckCircle2
                                    size={19}
                                    className="text-green-700"
                                />

                                <div>
                                    <h3 className="text-[13px] font-bold text-[#285d35]">
                                        Balance Response Received
                                    </h3>

                                    <p className="text-[10px] text-[#68816c]">
                                        Your card balance details are displayed below.
                                    </p>
                                </div>
                            </div>

                            <div className="mb-4 rounded-lg border border-[#dcebd9] bg-white p-4">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-[#849287]">
                                    Available Balance
                                </p>

                                <p className="mt-1 text-[26px] font-extrabold text-[#31563a]">
                                    {currencySymbol}
                                    {result.balance !== undefined &&
                                    result.balance !== null
                                        ? result.balance
                                        : "N/A"}
                                </p>

                                {currencyCode && (
                                    <p className="mt-1 text-[10px] text-[#849287]">
                                        {currencyCode}
                                    </p>
                                )}
                            </div>

                            {displayFields.length > 0 ? (
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {displayFields.map((field, index) => (
                                        <div
                                            key={`${field.label}-${index}`}
                                            className="rounded-lg border border-[#e4ede1] bg-white p-3"
                                        >
                                            <p className="mb-1 text-[9px] font-bold uppercase tracking-wide text-[#8b9690]">
                                                {field.label}
                                            </p>

                                            <p className="break-words text-[13px] font-bold text-[#31563a]">
                                                {field.value}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-[11px] text-[#68816c]">
                                    Balance response received, but no additional
                                    details were returned.
                                </p>
                            )}

                        </div>
                    )}

                </section>

                <aside className="space-y-4">

                    <div className="rounded-xl bg-[#51232d] p-5 text-white">
                        <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                            <ShieldCheck size={19} />
                        </div>

                        <h3 className="text-[13px] font-bold">
                            Secure Balance Check
                        </h3>

                        <p className="mt-2 text-[10px] leading-5 text-white/70">
                            Your card details are sent securely to our
                            server for verification with the gift card provider.
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#eee8df] bg-white p-5">
                        <h3 className="text-[12px] font-bold text-[#392b2d]">
                            Need Help?
                        </h3>

                        <p className="mt-2 text-[10px] leading-5 text-[#918581]">
                            Make sure your card number and PIN are correct.
                            If you still cannot check your balance, contact
                            our support team.
                        </p>

                        <Link
                            href="/contact"
                            className="mt-4 inline-flex items-center gap-1 text-[10px] font-bold text-[#8d6336] transition hover:text-[#51232d]"
                        >
                            Contact Support
                            <ChevronRight size={13} />
                        </Link>
                    </div>

                </aside>

            </div>
        </div>
    );
}
