
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Palette,
    RefreshCw,
    Save,
    RotateCcw,
    Check,
    Monitor,
    Smartphone,
    Eye,
    LoaderCircle,
    Gift,
    Sun,
    Paintbrush,
} from "lucide-react";
import Swal from "sweetalert2";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = API_BASE.endsWith("/api") ? API_BASE : `${API_BASE}/api`;
const SETTINGS_URL = `${API_URL}/website-colors`;
const RESET_URL = `${API_URL}/website-colors/reset`;

const DEFAULT_COLORS = {
    primaryColor: "#51232D",
    secondaryColor: "#B89559",
    accentColor: "#DCC18F",
    backgroundColor: "#F8F5EF",
    surfaceColor: "#FFFFFF",
    textColor: "#35151D",
    footerBackgroundColor: "#35151D",
    footerTextColor: "#FFFFFF",
};

const COLOR_FIELDS = [
    { key: "primaryColor", label: "Primary", category: "Brand" },
    { key: "secondaryColor", label: "Secondary", category: "Brand" },
    { key: "accentColor", label: "Accent", category: "Brand" },
    { key: "backgroundColor", label: "Background", category: "Layout" },
    { key: "surfaceColor", label: "Surface", category: "Layout" },
    { key: "textColor", label: "Text", category: "Layout" },
    { key: "footerBackgroundColor", label: "Footer Background", category: "Footer" },
    { key: "footerTextColor", label: "Footer Text", category: "Footer" },
];

const normalizeColor = (value, fallback) => {
    if (typeof value !== "string") return fallback;

    const color = value.trim();

    if (/^#[0-9A-Fa-f]{6}$/.test(color)) return color.toUpperCase();

    if (/^#[0-9A-Fa-f]{3}$/.test(color)) {
        return (
            "#" +
            color.slice(1).split("").map((c) => c + c).join("")
        ).toUpperCase();
    }

    return fallback;
};

const isValidHex = (value) =>
    typeof value === "string" && /^#[0-9A-Fa-f]{6}$/.test(value);

const getAdminToken = () => {
    if (typeof window === "undefined") return "";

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
            localStorage.getItem(key) || sessionStorage.getItem(key);

        if (value) return value;
    }

    const cookie = document.cookie
        .split("; ")
        .find((item) => item.startsWith("tranzift_token="));

    return cookie
        ? decodeURIComponent(cookie.split("=").slice(1).join("="))
        : "";
};

const getAuthHeaders = () => {
    const token = getAdminToken();

    return {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
};

const readResponse = async (response) => {
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
        return response.json();
    }

    const content = await response.text();

    try {
        return JSON.parse(content);
    } catch {
        return { message: content };
    }
};

const getSettingsFromResponse = (response) =>
    response?.data?.settings ||
    response?.settings ||
    response?.data ||
    response?.websiteColors ||
    response ||
    {};

const extractColors = (settings) => {
    const result = {};

    COLOR_FIELDS.forEach(({ key }) => {
        result[key] = normalizeColor(
            settings?.[key],
            DEFAULT_COLORS[key]
        );
    });

    return result;
};

const alertOptions = {
    confirmButtonColor: "#51232D",
};

export default function WebsiteColorSettingsPage() {
    const [colors, setColors] = useState({ ...DEFAULT_COLORS });
    const [originalColors, setOriginalColors] = useState({ ...DEFAULT_COLORS });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [resetting, setResetting] = useState(false);
    const [previewMode, setPreviewMode] = useState("desktop");
    const [error, setError] = useState("");

    const hasChanges = useMemo(
        () => COLOR_FIELDS.some(({ key }) => colors[key] !== originalColors[key]),
        [colors, originalColors]
    );

    const hasInvalidColors = useMemo(
        () => COLOR_FIELDS.some(({ key }) => !isValidHex(colors[key])),
        [colors]
    );

    const fetchSettings = useCallback(async (showMessage = false) => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch(SETTINGS_URL, {
                method: "GET",
                credentials: "include",
                cache: "no-store",
                headers: { Accept: "application/json" },
            });

            const result = await readResponse(response);

            if (!response.ok || result.success === false) {
                throw new Error(result.message || "Unable to load website colors.");
            }

            const fetched = extractColors(getSettingsFromResponse(result));

            setColors(fetched);
            setOriginalColors(fetched);

            if (showMessage) {
                Swal.fire({
                    ...alertOptions,
                    icon: "success",
                    title: "Refreshed",
                    text: "Latest saved colors loaded.",
                });
            }
        } catch (err) {
            setError(err.message || "Something went wrong.");

            Swal.fire({
                ...alertOptions,
                icon: "error",
                title: "Unable to Load",
                text: err.message || "Failed to load website colors.",
            });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSettings();
    }, [fetchSettings]);

    const handleColorChange = (key, value) => {
        setColors((prev) => ({
            ...prev,
            [key]: value.toUpperCase(),
        }));
    };

    const handleHexChange = (key, value) => {
        let formatted = value.toUpperCase().replace(/\s/g, "");

        if (formatted && !formatted.startsWith("#")) {
            formatted = `#${formatted}`;
        }

        setColors((prev) => ({
            ...prev,
            [key]: formatted,
        }));
    };

    const handleSave = async () => {
        const invalid = COLOR_FIELDS.find(({ key }) => !isValidHex(colors[key]));

        if (invalid) {
            Swal.fire({
                ...alertOptions,
                icon: "warning",
                title: "Invalid HEX",
                text: `Please enter a valid color for ${invalid.label}.`,
            });
            return;
        }

        setSaving(true);
        setError("");

        try {
            const response = await fetch(SETTINGS_URL, {
                method: "PUT",
                credentials: "include",
                headers: {
                    ...getAuthHeaders(),
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(colors),
            });

            const result = await readResponse(response);

            if (!response.ok || result.success === false) {
                throw new Error(result.message || "Unable to save colors.");
            }

            const saved = extractColors(getSettingsFromResponse(result));

            setColors(saved);
            setOriginalColors(saved);

            window.dispatchEvent(new Event("websiteColorsUpdated"));

            await Swal.fire({
                ...alertOptions,
                icon: "success",
                title: "Changes Saved",
                text: "Website color settings updated successfully.",
            });
        } catch (err) {
            Swal.fire({
                ...alertOptions,
                icon: "error",
                title: "Save Failed",
                text: err.message || "Something went wrong.",
            });
        } finally {
            setSaving(false);
        }
    };

    const handleReset = async () => {
        const confirmation = await Swal.fire({
            ...alertOptions,
            icon: "warning",
            title: "Reset Color Palette?",
            text: "Default Tranzift colors will be saved to the database.",
            showCancelButton: true,
            confirmButtonText: "Reset Colors",
            cancelButtonText: "Cancel",
            cancelButtonColor: "#9CA3AF",
        });

        if (!confirmation.isConfirmed) return;

        setResetting(true);
        setError("");

        try {
            const response = await fetch(RESET_URL, {
                method: "POST",
                credentials: "include",
                headers: getAuthHeaders(),
            });

            const result = await readResponse(response);

            if (!response.ok || result.success === false) {
                throw new Error(result.message || "Unable to reset colors.");
            }

            const reset = extractColors(getSettingsFromResponse(result));

            setColors(reset);
            setOriginalColors(reset);

            window.dispatchEvent(new Event("websiteColorsUpdated"));

            await Swal.fire({
                ...alertOptions,
                icon: "success",
                title: "Palette Reset",
                text: "Default colors have been restored.",
            });
        } catch (err) {
            Swal.fire({
                ...alertOptions,
                icon: "error",
                title: "Reset Failed",
                text: err.message || "Unable to reset colors.",
            });
        } finally {
            setResetting(false);
        }
    };

    const primary = normalizeColor(colors.primaryColor, DEFAULT_COLORS.primaryColor);
    const secondary = normalizeColor(colors.secondaryColor, DEFAULT_COLORS.secondaryColor);
    const accent = normalizeColor(colors.accentColor, DEFAULT_COLORS.accentColor);
    const background = normalizeColor(colors.backgroundColor, DEFAULT_COLORS.backgroundColor);
    const surface = normalizeColor(colors.surfaceColor, DEFAULT_COLORS.surfaceColor);
    const text = normalizeColor(colors.textColor, DEFAULT_COLORS.textColor);
    const footerBackground = normalizeColor(
        colors.footerBackgroundColor,
        DEFAULT_COLORS.footerBackgroundColor
    );
    const footerText = normalizeColor(
        colors.footerTextColor,
        DEFAULT_COLORS.footerTextColor
    );

    if (loading) {
        return (
            <div className="flex min-h-[55vh] items-center justify-center">
                <div className="flex items-center gap-2.5 text-sm font-medium text-[#776A65]">
                    <LoaderCircle size={20} className="animate-spin text-[#B89559]" />
                    Loading color settings...
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8F5EF] px-3 py-4 sm:px-5 lg:px-6">
            <div className="mx-auto max-w-[1250px] space-y-4">

                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#B89559]">
                            <Palette size={13} />
                            Website Customization
                        </div>
                        <h1 className="text-xl font-bold tracking-tight text-[#35151D]">
                            Color Settings
                        </h1>
                        <p className="mt-1 text-xs text-[#887B74]">
                            Customize your website's brand colors and preview changes.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            onClick={() => fetchSettings(true)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E8DED2] bg-white px-3 text-[11px] font-bold text-[#59464A] transition hover:bg-[#FAF7F2] disabled:opacity-50"
                            disabled={saving || resetting}
                        >
                            <RefreshCw size={13} />
                            Refresh
                        </button>

                        <button
                            onClick={() => setColors({ ...originalColors })}
                            disabled={!hasChanges || saving || resetting}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E8DED2] bg-white px-3 text-[11px] font-bold text-[#59464A] transition hover:bg-[#FAF7F2] disabled:opacity-50"
                        >
                            <RotateCcw size={13} />
                            Discard
                        </button>

                        <button
                            onClick={handleSave}
                            disabled={!hasChanges || saving || resetting || hasInvalidColors}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#51232D] px-4 text-[11px] font-bold text-white shadow-sm transition hover:bg-[#3D1921] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving ? (
                                <LoaderCircle size={14} className="animate-spin" />
                            ) : (
                                <Save size={14} />
                            )}
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                        {error}
                    </div>
                )}

                <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_1fr]">

                    <div className="space-y-4">
                        <section className="overflow-hidden rounded-xl border border-[#EAE1D7] bg-white shadow-sm">
                            <div className="flex items-center justify-between border-b border-[#F0E9E1] px-4 py-3">
                                <div className="flex items-center gap-2">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F8F1E7] text-[#B89559]">
                                        <Paintbrush size={16} />
                                    </div>
                                    <div>
                                        <h2 className="text-xs font-bold text-[#35151D]">
                                            Color Palette
                                        </h2>
                                        <p className="text-[10px] text-[#968982]">
                                            Choose colors or enter HEX values
                                        </p>
                                    </div>
                                </div>
                                <span className="rounded-md bg-[#F8F5EF] px-2 py-1 text-[9px] font-bold text-[#92785C]">
                                    8 COLORS
                                </span>
                            </div>

                            <div className="grid grid-cols-1 divide-y divide-[#F3EEE8] sm:grid-cols-2 sm:divide-y-0 sm:divide-x">
                                {COLOR_FIELDS.map((field) => {
                                    const validColor = normalizeColor(
                                        colors[field.key],
                                        DEFAULT_COLORS[field.key]
                                    );

                                    return (
                                        <div key={field.key} className="p-3.5">
                                            <div className="mb-2 flex items-center justify-between">
                                                <div>
                                                    <p className="text-xs font-bold text-[#49363A]">
                                                        {field.label}
                                                    </p>
                                                    <p className="text-[9px] text-[#A0958E]">
                                                        {field.category}
                                                    </p>
                                                </div>
                                                <span
                                                    className="h-6 w-6 rounded-md border border-black/10 shadow-sm"
                                                    style={{ backgroundColor: validColor }}
                                                />
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <label
                                                    htmlFor={`${field.key}-picker`}
                                                    className="relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-[#E9E0D5] bg-[#FAF7F2] text-[#51232D] hover:bg-[#F5EEE5]"
                                                    title="Choose color"
                                                >
                                                    <Palette size={15} />
                                                    <input
                                                        id={`${field.key}-picker`}
                                                        type="color"
                                                        value={validColor}
                                                        onChange={(e) =>
                                                            handleColorChange(field.key, e.target.value)
                                                        }
                                                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                                                    />
                                                </label>

                                                <div className="flex h-9 min-w-0 flex-1 items-center rounded-lg border border-[#E9E0D5] px-2.5 focus-within:border-[#B89559]">
                                                    <span className="mr-2 text-[9px] font-bold text-[#A99D96]">
                                                        HEX
                                                    </span>
                                                    <input
                                                        type="text"
                                                        maxLength={7}
                                                        value={colors[field.key]}
                                                        onChange={(e) =>
                                                            handleHexChange(field.key, e.target.value)
                                                        }
                                                        className="min-w-0 flex-1 bg-transparent text-[11px] font-bold uppercase text-[#35151D] outline-none"
                                                        placeholder="#000000"
                                                    />
                                                </div>
                                            </div>

                                            {!isValidHex(colors[field.key]) && (
                                                <p className="mt-1.5 text-[10px] text-red-500">
                                                    Enter a valid HEX color.
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0E9E1] bg-[#FCFAF7] px-4 py-3">
                                <p className="text-[10px] text-[#968982]">
                                    Changes are saved to MongoDB.
                                </p>
                                <button
                                    onClick={handleReset}
                                    disabled={resetting || saving}
                                    className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#8B6655] hover:text-[#51232D] disabled:opacity-50"
                                >
                                    {resetting ? (
                                        <LoaderCircle size={12} className="animate-spin" />
                                    ) : (
                                        <RotateCcw size={12} />
                                    )}
                                    Reset Defaults
                                </button>
                            </div>
                        </section>

                        <section className="rounded-xl border border-[#EAE1D7] bg-white p-4 shadow-sm">
                            <div className="mb-3 flex items-center justify-between">
                                <h2 className="text-xs font-bold text-[#35151D]">
                                    Selected Palette
                                </h2>
                                <Palette size={15} className="text-[#B89559]" />
                            </div>

                            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                                {COLOR_FIELDS.map((field) => {
                                    const color = normalizeColor(
                                        colors[field.key],
                                        DEFAULT_COLORS[field.key]
                                    );

                                    return (
                                        <div key={field.key} className="min-w-0">
                                            <div
                                                className="h-10 rounded-md border border-black/5"
                                                style={{ backgroundColor: color }}
                                            />
                                            <p className="mt-1.5 truncate text-[9px] font-bold text-[#6F5E58]">
                                                {field.label}
                                            </p>
                                            <p className="text-[9px] text-[#A99D96]">
                                                {color}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    </div>

                    <div className="space-y-4">
                        <section className="overflow-hidden rounded-xl border border-[#EAE1D7] bg-white shadow-sm">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0E9E1] px-4 py-3">
                                <div className="flex items-center gap-2">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F8F1E7] text-[#B89559]">
                                        <Eye size={16} />
                                    </div>
                                    <div>
                                        <h2 className="text-xs font-bold text-[#35151D]">
                                            Live Preview
                                        </h2>
                                        <p className="text-[10px] text-[#968982]">
                                            Preview your selected theme
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center rounded-lg bg-[#F6F2EC] p-0.5">
                                    <button
                                        onClick={() => setPreviewMode("desktop")}
                                        className={`flex h-7 items-center gap-1 rounded-md px-2.5 text-[10px] font-bold ${
                                            previewMode === "desktop"
                                                ? "bg-white text-[#51232D] shadow-sm"
                                                : "text-[#93857E]"
                                        }`}
                                    >
                                        <Monitor size={12} />
                                        Desktop
                                    </button>
                                    <button
                                        onClick={() => setPreviewMode("mobile")}
                                        className={`flex h-7 items-center gap-1 rounded-md px-2.5 text-[10px] font-bold ${
                                            previewMode === "mobile"
                                                ? "bg-white text-[#51232D] shadow-sm"
                                                : "text-[#93857E]"
                                        }`}
                                    >
                                        <Smartphone size={12} />
                                        Mobile
                                    </button>
                                </div>
                            </div>

                            <div className="bg-[#F3EFE9] p-3 sm:p-4">
                                <div
                                    className={`mx-auto overflow-hidden rounded-lg border border-black/5 shadow-md transition-all duration-300 ${
                                        previewMode === "mobile" ? "max-w-[280px]" : "max-w-full"
                                    }`}
                                    style={{
                                        backgroundColor: background,
                                        color: text,
                                    }}
                                >
                                    <div
                                        className="flex items-center justify-between gap-2 px-3 py-2.5"
                                        style={{ backgroundColor: surface }}
                                    >
                                        <div className="flex items-center gap-1.5">
                                            <div
                                                className="flex h-7 w-7 items-center justify-center rounded-md text-[10px] font-bold text-white"
                                                style={{ backgroundColor: primary }}
                                            >
                                                T
                                            </div>
                                            <span className="text-xs font-extrabold">
                                                Tranzift
                                            </span>
                                        </div>

                                        <div className="flex gap-2.5 text-[9px] font-semibold opacity-70">
                                            <span>Home</span>
                                            <span>Gift Cards</span>
                                            {previewMode === "desktop" && <span>Contact</span>}
                                        </div>
                                    </div>

                                    <div className="px-3.5 py-5 sm:px-5 sm:py-6">
                                        <div
                                            className="mb-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[8px] font-bold"
                                            style={{
                                                backgroundColor: `${accent}55`,
                                                color: primary,
                                            }}
                                        >
                                            <Sun size={10} />
                                            THE PERFECT GIFT
                                        </div>

                                        <h3 className="max-w-xs text-lg font-extrabold leading-tight sm:text-xl">
                                            Make Every Occasion Special
                                        </h3>

                                        <p className="mt-1.5 max-w-xs text-[10px] leading-4 opacity-65">
                                            Discover thoughtful gift cards for every celebration.
                                        </p>

                                        <div className="mt-4 flex flex-wrap gap-2">
                                            <button
                                                className="rounded-md px-3 py-2 text-[9px] font-bold text-white"
                                                style={{ backgroundColor: primary }}
                                            >
                                                Explore Gift Cards
                                            </button>
                                            <button
                                                className="rounded-md border px-3 py-2 text-[9px] font-bold"
                                                style={{
                                                    borderColor: secondary,
                                                    color: primary,
                                                }}
                                            >
                                                Learn More
                                            </button>
                                        </div>
                                    </div>

                                    <div
                                        className="px-3.5 py-4 sm:px-5"
                                        style={{ backgroundColor: surface }}
                                    >
                                        <div className="mb-2.5 flex items-center justify-between">
                                            <h4 className="text-[10px] font-extrabold">
                                                Popular Gift Cards
                                            </h4>
                                            <span
                                                className="text-[9px] font-bold"
                                                style={{ color: secondary }}
                                            >
                                                View All
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2">
                                            {[1, 2].map((item) => (
                                                <div
                                                    key={item}
                                                    className="overflow-hidden rounded-md border border-black/5"
                                                    style={{ backgroundColor: background }}
                                                >
                                                    <div
                                                        className="flex h-16 items-center justify-center"
                                                        style={{
                                                            backgroundColor:
                                                                item === 1 ? `${secondary}35` : `${accent}65`,
                                                        }}
                                                    >
                                                        <Gift size={27} strokeWidth={1.5} color={primary} />
                                                    </div>
                                                    <div className="p-2">
                                                        <p className="text-[9px] font-bold">
                                                            {item === 1 ? "Premium Gift Card" : "Special Gift Card"}
                                                        </p>
                                                        <div className="mt-1.5 flex items-center justify-between">
                                                            <span className="text-[9px] font-bold">₹1,000</span>
                                                            <span
                                                                className="rounded px-1.5 py-1 text-[7px] font-bold text-white"
                                                                style={{ backgroundColor: primary }}
                                                            >
                                                                Buy Now
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div
                                        className="px-3 py-2 text-center text-[8px] font-medium"
                                        style={{ backgroundColor: footerBackground, color: footerText }}
                                    >
                                        © 2026 Tranzift. All rights reserved.
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-1.5 border-t border-[#F0E9E1] px-4 py-2.5">
                                <Check size={12} className="text-[#B89559]" />
                                <p className="text-[10px] text-[#968982]">
                                    Preview updates automatically.
                                </p>
                            </div>
                        </section>

                        <section className="rounded-xl border border-[#EAE1D7] bg-white p-4 shadow-sm">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-xs font-bold text-[#35151D]">
                                        Theme Status
                                    </h3>
                                    <p className="mt-1 text-[10px] text-[#968982]">
                                        Your website color configuration
                                    </p>
                                </div>

                                <span
                                    className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${
                                        hasChanges
                                            ? "bg-[#FFF1D9] text-[#9A6B25]"
                                            : "bg-[#EAF5EC] text-[#43804D]"
                                    }`}
                                >
                                    {hasChanges ? "Unsaved Changes" : "All Saved"}
                                </span>
                            </div>

                            <div className="mt-3 flex items-center justify-between border-t border-[#F0E9E1] pt-3">
                                <span className="text-[10px] text-[#968982]">
                                    Storage
                                </span>
                                <span className="text-[10px] font-bold text-[#59464A]">
                                    MongoDB · Website Colors
                                </span>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
}
