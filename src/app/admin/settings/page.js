
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Settings,
    Globe,
    Image as ImageIcon,
    Mail,
    Phone,
    MapPin,
    Share2,
    Layout,
    FileText,
    Save,
    RotateCcw,
    Loader2,
    AlertCircle,
    CheckCircle2,
    Upload,
    X,
    Type,
    Eye,
    Search,
    Link as LinkIcon,
    Hash,
    ShieldCheck,
    Sparkles,
    ExternalLink,
    Building2,
    ChevronRight,
} from "lucide-react";

import Swal from "sweetalert2";

const API_URL = (() => {
    const url = (
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
    ).replace(/\/+$/, "");

    return url.endsWith("/api") ? url : `${url}/api`;
})();

const API_ORIGIN = API_URL.replace(/\/api$/, "");

const initialSettings = {
    siteName: "",
    tagline: "",
    logo: "",
    favicon: "",
    email: "",
    phone: "",
    alternatePhone: "",
    address: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
    facebook: "",
    instagram: "",
    linkedin: "",
    youtube: "",
    heroTitle: "",
    heroSubtitle: "",
    heroDescription: "",
    heroButtonText: "",
    heroButtonLink: "",
    aboutTitle: "",
    aboutDescription: "",
    footerDescription: "",
    copyright: "",
    metaTitle: "",
    metaDescription: "",
    metaKeywords: "",
    canonicalUrl: "",
    metaRobots: "index, follow",
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
    isActive: true,
};

const socialLinks = [
    {
        key: "facebook",
        label: "Facebook",
        placeholder: "https://facebook.com/yourpage",
    },
    {
        key: "instagram",
        label: "Instagram",
        placeholder: "https://instagram.com/yourpage",
    },
    {
        key: "linkedin",
        label: "LinkedIn",
        placeholder: "https://linkedin.com/company/yourpage",
    },
    {
        key: "youtube",
        label: "YouTube",
        placeholder: "https://youtube.com/@yourchannel",
    },
];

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

function getSettings(result) {
    return (
        result?.data?.settings ||
        result?.data?.siteSettings ||
        result?.data ||
        result?.settings ||
        result?.siteSettings ||
        result ||
        {}
    );
}

function getImageUrl(path) {
    if (!path || typeof path !== "string") return "";

    if (
        path.startsWith("http://") ||
        path.startsWith("https://") ||
        path.startsWith("blob:")
    ) {
        return path;
    }

    return `${API_ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`;
}

function SectionHeading({ icon: Icon, title, description, badge }) {
    return (
        <div className="mb-5 flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F8F5EF] text-[#51232D]">
                    <Icon size={17} />
                </div>

                <div className="min-w-0">
                    <h3 className="text-xs font-bold text-[#51232D] sm:text-sm">
                        {title}
                    </h3>

                    <p className="mt-1 text-[10px] leading-5 text-slate-400">
                        {description}
                    </p>
                </div>
            </div>

            {badge && (
                <span className="shrink-0 rounded-md bg-[#F8F5EF] px-2 py-1 text-[9px] font-bold text-[#8C6531]">
                    {badge}
                </span>
            )}
        </div>
    );
}

function FormField({
    label,
    value,
    onChange,
    placeholder,
    type = "text",
    icon: Icon,
    textarea = false,
    rows = 3,
    maxLength,
    hint,
}) {
    return (
        <div className="min-w-0">
            <div className="mb-2 flex items-center justify-between gap-2">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {label}
                </label>

                {maxLength && (
                    <span className="text-[9px] tabular-nums text-slate-400">
                        {(value || "").length}/{maxLength}
                    </span>
                )}
            </div>

            <div className="relative">
                {Icon && (
                    <Icon
                        size={14}
                        className={`absolute left-3 text-slate-400 ${
                            textarea
                                ? "top-3"
                                : "top-1/2 -translate-y-1/2"
                        }`}
                    />
                )}

                {textarea ? (
                    <textarea
                        rows={rows}
                        maxLength={maxLength}
                        value={value || ""}
                        onChange={(event) => onChange(event.target.value)}
                        placeholder={placeholder}
                        className={`w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs leading-5 text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#B89559] focus:ring-4 focus:ring-[#B89559]/10 ${
                            Icon ? "pl-9" : ""
                        }`}
                    />
                ) : (
                    <input
                        type={type}
                        maxLength={maxLength}
                        value={value || ""}
                        onChange={(event) => onChange(event.target.value)}
                        placeholder={placeholder}
                        className={`h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#B89559] focus:ring-4 focus:ring-[#B89559]/10 ${
                            Icon ? "pl-9" : ""
                        }`}
                    />
                )}
            </div>

            {hint && (
                <p className="mt-1.5 text-[10px] leading-4 text-slate-400">
                    {hint}
                </p>
            )}
        </div>
    );
}

function ImageUpload({
    label,
    description,
    value,
    file,
    onChange,
    accept,
    compact = false,
}) {
    const [preview, setPreview] = useState("");

    useEffect(() => {
        if (!file) {
            setPreview(getImageUrl(value));
            return;
        }

        const objectUrl = URL.createObjectURL(file);
        setPreview(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [file, value]);

    return (
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5 transition hover:border-[#DCC18F]">
            <div className="flex items-center gap-3">
                <div
                    className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-[#F8F5EF] ${
                        compact ? "h-14 w-14" : "h-[68px] w-[68px]"
                    }`}
                >
                    {preview ? (
                        <img
                            src={preview}
                            alt={label}
                            className="h-full w-full object-contain p-1.5"
                        />
                    ) : (
                        <ImageIcon size={22} className="text-[#B89559]" />
                    )}
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold text-slate-700">
                        {label}
                    </p>

                    <p className="mt-1 text-[9px] leading-4 text-slate-400">
                        {description}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                        <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#51232D] px-3 text-[9px] font-bold text-white transition hover:bg-[#3e1922]">
                            <Upload size={12} />
                            Upload

                            <input
                                type="file"
                                accept={accept}
                                className="hidden"
                                onChange={(event) => {
                                    const selectedFile =
                                        event.target.files?.[0] || null;

                                    onChange(selectedFile);
                                    event.target.value = "";
                                }}
                            />
                        </label>

                        {file && (
                            <button
                                type="button"
                                onClick={() => onChange(null)}
                                className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[9px] font-semibold text-red-500 hover:bg-red-50"
                            >
                                <X size={12} />
                                Remove
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {file && (
                <p className="mt-2 truncate rounded-md bg-emerald-50 px-2 py-1.5 text-[9px] text-emerald-700">
                    Selected: {file.name}
                </p>
            )}
        </div>
    );
}

function Toggle({ checked, onChange, label, description }) {
    return (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#FAFAF9] p-3">
            <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-700">
                    {label}
                </p>
                {description && (
                    <p className="mt-1 text-[9px] leading-4 text-slate-400">
                        {description}
                    </p>
                )}
            </div>

            <button
                type="button"
                role="switch"
                aria-checked={Boolean(checked)}
                onClick={() => onChange(!checked)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                    checked ? "bg-emerald-500" : "bg-slate-300"
                }`}
            >
                <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
                        checked ? "left-6" : "left-1"
                    }`}
                />
            </button>
        </div>
    );
}

function PreviewRow({ label, value }) {
    return (
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 py-2 last:border-0">
            <span className="shrink-0 text-[10px] text-slate-400">
                {label}
            </span>
            <span className="min-w-0 break-all text-right text-[10px] font-semibold text-slate-600">
                {value || "Not added"}
            </span>
        </div>
    );
}

export default function SiteSettingsPage() {
    const [settings, setSettings] = useState(initialSettings);

    const [logoFile, setLogoFile] = useState(null);
    const [faviconFile, setFaviconFile] = useState(null);
    const [ogImageFile, setOgImageFile] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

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

    const updateField = useCallback((key, value) => {
        setSettings((previous) => ({
            ...previous,
            [key]: value,
        }));
    }, []);

    const fetchSettings = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(`${API_URL}/site-settings`, {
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
                throw new Error(
                    result.message || "Unable to fetch site settings."
                );
            }

            const data = getSettings(result);

            setSettings({
                ...initialSettings,
                ...data,
                copyright:
                    data?.copyright ?? data?.footerCopyright ?? "",
                isActive: data?.isActive ?? true,
            });

            setLogoFile(null);
            setFaviconFile(null);
            setOgImageFile(null);
        } catch (err) {
            console.error("Fetch Site Settings Error:", err);
            setError(err.message || "Unable to load site settings.");
        } finally {
            setLoading(false);
        }
    }, [getAuthHeaders]);

    useEffect(() => {
        fetchSettings();
    }, [fetchSettings]);

    const saveSettings = async (event) => {
        event.preventDefault();

        if (saving) return;

        try {
            setSaving(true);
            setError("");

            const formData = new FormData();

            Object.entries(settings).forEach(([key, value]) => {
                if (["logo", "favicon", "ogImage"].includes(key)) return;

                formData.append(
                    key,
                    typeof value === "boolean"
                        ? String(value)
                        : value ?? ""
                );
            });

            if (logoFile) formData.append("logo", logoFile);
            if (faviconFile) formData.append("favicon", faviconFile);
            if (ogImageFile) formData.append("ogImage", ogImageFile);

            const response = await fetch(`${API_URL}/site-settings`, {
                method: "PUT",
                headers: getAuthHeaders(),
                body: formData,
            });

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
                    result.message || "Unable to save site settings."
                );
            }

            setLogoFile(null);
            setFaviconFile(null);
            setOgImageFile(null);

            await Swal.fire({
                icon: "success",
                title: "Settings Saved",
                text:
                    result.message ||
                    "Your website settings have been updated successfully.",
                confirmButtonColor: "#51232D",
            });

            await fetchSettings();
        } catch (err) {
            console.error("Save Site Settings Error:", err);

            setError(err.message || "Unable to save site settings.");

            await Swal.fire({
                icon: "error",
                title: "Save Failed",
                text: err.message || "Something went wrong.",
                confirmButtonColor: "#51232D",
            });
        } finally {
            setSaving(false);
        }
    };

    const sections = useMemo(
        () => [
            { title: "Website Information", icon: Globe },
            { title: "Contact Information", icon: Phone },
            { title: "Social Media", icon: Share2 },
            { title: "Homepage Hero", icon: Layout },
            { title: "About & Footer", icon: FileText },
            { title: "SEO & Search", icon: Search },
        ],
        []
    );

    const [logoPreview, setLogoPreview] = useState("");

    useEffect(() => {
        if (!logoFile) {
            setLogoPreview(getImageUrl(settings.logo));
            return;
        }

        const objectUrl = URL.createObjectURL(logoFile);
        setLogoPreview(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [logoFile, settings.logo]);

    if (loading) {
        return (
            <div className="flex min-h-[350px] flex-col items-center justify-center gap-3">
                <Loader2
                    size={30}
                    className="animate-spin text-[#B89559]"
                />
                <p className="text-xs font-medium text-slate-500">
                    Loading site settings...
                </p>
            </div>
        );
    }

    return (
        <form
            onSubmit={saveSettings}
            className="w-full min-w-0 space-y-4 pb-6 sm:space-y-5"
        >
            <div className="sticky top-0 z-30 -mx-3 flex flex-col gap-3 border-b border-slate-200 bg-white/95 px-3 py-3 shadow-sm backdrop-blur-xl sm:-mx-5 sm:flex-row sm:items-center sm:justify-between sm:px-5 lg:-mx-6 lg:px-6">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#51232D] text-white shadow-sm">
                        <Settings size={18} />
                    </div>

                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <h1 className="truncate text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                                Site Settings
                            </h1>

                            <span className="hidden rounded-md bg-[#F8F5EF] px-2 py-1 text-[9px] font-bold text-[#8C6531] sm:inline-flex">
                                ADMIN
                            </span>
                        </div>

                        <p className="mt-0.5 truncate text-[10px] text-slate-500 sm:text-[11px]">
                            Manage your website from one place.
                        </p>
                    </div>
                </div>

                <div className="flex w-full gap-2 sm:w-auto">
                    <button
                        type="button"
                        onClick={fetchSettings}
                        disabled={saving || loading}
                        className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-[10px] font-bold text-slate-600 transition hover:border-[#B89559] hover:bg-[#F8F5EF] hover:text-[#51232D] disabled:opacity-50 sm:flex-none"
                    >
                        <RotateCcw size={13} />
                        Reload
                    </button>

                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-[#51232D] px-4 text-[10px] font-bold text-white shadow-sm transition hover:bg-[#3e1922] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                    >
                        {saving ? (
                            <Loader2 size={13} className="animate-spin" />
                        ) : (
                            <Save size={13} />
                        )}
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            </div>

            {error && (
                <div className="flex items-start justify-between gap-3 rounded-xl border border-red-100 bg-red-50 px-3.5 py-3 text-xs text-red-600">
                    <span className="flex min-w-0 items-start gap-2">
                        <AlertCircle size={15} className="mt-0.5 shrink-0" />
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

            <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-3">
                <div className="min-w-0 space-y-4 xl:col-span-2">
                    <section
                        id="website-information"
                        className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
                    >
                        <SectionHeading
                            icon={Globe}
                            title="Website Information"
                            description="Your website identity, branding and availability."
                            badge="GENERAL"
                        />

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField
                                label="Website Name"
                                value={settings.siteName}
                                onChange={(value) => updateField("siteName", value)}
                                placeholder="Enter website name"
                                icon={Globe}
                            />

                            <FormField
                                label="Tagline"
                                value={settings.tagline}
                                onChange={(value) => updateField("tagline", value)}
                                placeholder="Your brand tagline"
                                icon={Type}
                            />
                        </div>

                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <ImageUpload
                                label="Website Logo"
                                description="Your primary brand logo."
                                value={settings.logo}
                                file={logoFile}
                                onChange={setLogoFile}
                                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                            />

                            <ImageUpload
                                label="Website Favicon"
                                description="Small icon displayed in browser tabs."
                                value={settings.favicon}
                                file={faviconFile}
                                onChange={setFaviconFile}
                                accept="image/png,image/x-icon,image/jpeg,image/svg+xml"
                            />
                        </div>

                        <div className="mt-4">
                            <Toggle
                                checked={settings.isActive}
                                onChange={(value) => updateField("isActive", value)}
                                label="Website Visibility"
                                description="Control whether your website is marked as active."
                            />
                        </div>
                    </section>

                    <section
                        id="contact-information"
                        className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
                    >
                        <SectionHeading
                            icon={Building2}
                            title="Contact Information"
                            description="Keep your business contact details updated."
                            badge="CONTACT"
                        />

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField
                                label="Email Address"
                                value={settings.email}
                                onChange={(value) => updateField("email", value)}
                                placeholder="support@example.com"
                                type="email"
                                icon={Mail}
                            />

                            <FormField
                                label="Phone Number"
                                value={settings.phone}
                                onChange={(value) => updateField("phone", value)}
                                placeholder="+91 9876543210"
                                icon={Phone}
                            />

                            <FormField
                                label="Alternate Phone"
                                value={settings.alternatePhone}
                                onChange={(value) => updateField("alternatePhone", value)}
                                placeholder="Enter alternate number"
                                icon={Phone}
                            />

                            <FormField
                                label="Pincode"
                                value={settings.pincode}
                                onChange={(value) => updateField("pincode", value)}
                                placeholder="Enter pincode"
                                icon={MapPin}
                            />

                            <div className="sm:col-span-2">
                                <FormField
                                    label="Full Address"
                                    value={settings.address}
                                    onChange={(value) => updateField("address", value)}
                                    placeholder="Enter complete business address"
                                    icon={MapPin}
                                    textarea
                                    rows={2}
                                />
                            </div>

                            <FormField
                                label="City"
                                value={settings.city}
                                onChange={(value) => updateField("city", value)}
                                placeholder="Enter city"
                            />

                            <FormField
                                label="State"
                                value={settings.state}
                                onChange={(value) => updateField("state", value)}
                                placeholder="Enter state"
                            />

                            <div className="sm:col-span-2">
                                <FormField
                                    label="Country"
                                    value={settings.country}
                                    onChange={(value) => updateField("country", value)}
                                    placeholder="Enter country"
                                />
                            </div>
                        </div>
                    </section>

                    <section
                        id="social-media"
                        className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
                    >
                        <SectionHeading
                            icon={Share2}
                            title="Social Media"
                            description="Connect your official social media profiles."
                            badge="SOCIAL"
                        />

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {socialLinks.map((item) => (
                                <FormField
                                    key={item.key}
                                    label={item.label}
                                    value={settings[item.key]}
                                    onChange={(value) => updateField(item.key, value)}
                                    placeholder={item.placeholder}
                                    icon={Globe}
                                />
                            ))}
                        </div>
                    </section>

                    <section
                        id="homepage-hero"
                        className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
                    >
                        <SectionHeading
                            icon={Layout}
                            title="Homepage Hero Section"
                            description="Control the main banner content displayed on your homepage."
                            badge="HOMEPAGE"
                        />

                        <div className="space-y-4">
                            <FormField
                                label="Hero Title"
                                value={settings.heroTitle}
                                onChange={(value) => updateField("heroTitle", value)}
                                placeholder="Enter homepage heading"
                                icon={Type}
                            />

                            <FormField
                                label="Hero Subtitle"
                                value={settings.heroSubtitle}
                                onChange={(value) => updateField("heroSubtitle", value)}
                                placeholder="Enter hero subtitle"
                            />

                            <FormField
                                label="Hero Description"
                                value={settings.heroDescription}
                                onChange={(value) => updateField("heroDescription", value)}
                                placeholder="Describe your homepage banner..."
                                textarea
                                rows={3}
                            />

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <FormField
                                    label="Button Text"
                                    value={settings.heroButtonText}
                                    onChange={(value) => updateField("heroButtonText", value)}
                                    placeholder="Shop Now"
                                />

                                <FormField
                                    label="Button Link"
                                    value={settings.heroButtonLink}
                                    onChange={(value) => updateField("heroButtonLink", value)}
                                    placeholder="/gift-cards"
                                    icon={LinkIcon}
                                />
                            </div>
                        </div>
                    </section>

                    <section
                        id="about-footer"
                        className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
                    >
                        <SectionHeading
                            icon={FileText}
                            title="About & Footer Content"
                            description="Manage your company information and footer content."
                            badge="CONTENT"
                        />

                        <div className="space-y-4">
                            <FormField
                                label="About Section Title"
                                value={settings.aboutTitle}
                                onChange={(value) => updateField("aboutTitle", value)}
                                placeholder="About Us"
                            />

                            <FormField
                                label="About Description"
                                value={settings.aboutDescription}
                                onChange={(value) => updateField("aboutDescription", value)}
                                placeholder="Write about your company..."
                                textarea
                                rows={5}
                            />

                            <FormField
                                label="Footer Description"
                                value={settings.footerDescription}
                                onChange={(value) => updateField("footerDescription", value)}
                                placeholder="Enter footer description..."
                                textarea
                                rows={3}
                            />

                            <FormField
                                label="Footer Copyright"
                                value={settings.copyright}
                                onChange={(value) => updateField("copyright", value)}
                                placeholder="© 2026 Your Website. All rights reserved."
                            />
                        </div>
                    </section>

                    <section
                        id="seo-settings"
                        className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
                    >
                        <SectionHeading
                            icon={Search}
                            title="SEO & Search Optimization"
                            description="Improve how your website appears in Google and other search engines."
                            badge="SEO"
                        />

                        <div className="space-y-5">
                            <div className="rounded-xl border border-[#DCC18F]/50 bg-[#F8F5EF]/60 p-3.5">
                                <div className="flex items-center gap-2">
                                    <Sparkles size={15} className="text-[#A67C3C]" />
                                    <p className="text-[11px] font-bold text-[#51232D]">
                                        Search Engine Preview
                                    </p>
                                </div>

                                <p className="mt-3 break-words text-sm font-semibold leading-5 text-blue-700">
                                    {settings.metaTitle || settings.siteName || "Your Website Title"}
                                </p>

                                <p className="mt-1 break-all text-[10px] text-emerald-700">
                                    {settings.canonicalUrl || "https://example.com"}
                                </p>

                                <p className="mt-1 line-clamp-2 text-[10px] leading-5 text-slate-500">
                                    {settings.metaDescription ||
                                        "Your website description will appear here in search results."}
                                </p>
                            </div>

                            <div className="space-y-4">
                                <FormField
                                    label="Meta Title"
                                    value={settings.metaTitle}
                                    onChange={(value) => updateField("metaTitle", value)}
                                    placeholder="Enter SEO title"
                                    icon={Type}
                                    maxLength={60}
                                    hint="A concise title is generally best for search results."
                                />

                                <FormField
                                    label="Meta Description"
                                    value={settings.metaDescription}
                                    onChange={(value) => updateField("metaDescription", value)}
                                    placeholder="Write a description for search engines..."
                                    textarea
                                    rows={3}
                                    maxLength={160}
                                />

                                <FormField
                                    label="Meta Keywords"
                                    value={settings.metaKeywords}
                                    onChange={(value) => updateField("metaKeywords", value)}
                                    placeholder="gift cards, digital vouchers, online gifts"
                                    icon={Hash}
                                />

                                <FormField
                                    label="Canonical URL"
                                    value={settings.canonicalUrl}
                                    onChange={(value) => updateField("canonicalUrl", value)}
                                    placeholder="https://example.com/"
                                    icon={LinkIcon}
                                />
                            </div>

                            <div className="border-t border-slate-100 pt-4">
                                <div className="mb-3 flex items-center gap-2">
                                    <ShieldCheck size={15} className="text-[#B89559]" />
                                    <h4 className="text-[11px] font-bold text-slate-700">
                                        Search Engine Instructions
                                    </h4>
                                </div>

                                <label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                    Robots Meta
                                </label>

                                <select
                                    value={settings.metaRobots}
                                    onChange={(event) =>
                                        updateField("metaRobots", event.target.value)
                                    }
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition focus:border-[#B89559] focus:ring-4 focus:ring-[#B89559]/10"
                                >
                                    <option value="index, follow">Index, Follow</option>
                                    <option value="noindex, follow">No Index, Follow</option>
                                    <option value="index, nofollow">Index, No Follow</option>
                                    <option value="noindex, nofollow">No Index, No Follow</option>
                                </select>
                            </div>

                            <div className="border-t border-slate-100 pt-4">
                                <div className="mb-3 flex items-center gap-2">
                                    <Globe size={15} className="text-[#B89559]" />
                                    <h4 className="text-[11px] font-bold text-slate-700">
                                        Open Graph Social Sharing
                                    </h4>
                                </div>

                                <div className="space-y-4">
                                    <FormField
                                        label="OG Title"
                                        value={settings.ogTitle}
                                        onChange={(value) => updateField("ogTitle", value)}
                                        placeholder="Social sharing title"
                                        maxLength={60}
                                    />

                                    <FormField
                                        label="OG Description"
                                        value={settings.ogDescription}
                                        onChange={(value) => updateField("ogDescription", value)}
                                        placeholder="Social sharing description..."
                                        textarea
                                        rows={3}
                                        maxLength={200}
                                    />

                                    <ImageUpload
                                        label="Open Graph Image"
                                        description="Recommended image size: 1200 × 630 pixels."
                                        value={settings.ogImage}
                                        file={ogImageFile}
                                        onChange={setOgImageFile}
                                        accept="image/png,image/jpeg,image/webp"
                                    />
                                </div>
                            </div>
                        </div>
                    </section>
                </div>

                <aside className="min-w-0 xl:sticky xl:top-[90px] xl:self-start">
                    <div className="space-y-4">
                        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
                                <div className="flex items-center gap-2">
                                    <Eye size={15} className="text-[#51232D]" />
                                    <h3 className="text-xs font-bold text-[#51232D]">
                                        Live Website Preview
                                    </h3>
                                </div>

                                <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-600">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                    LIVE
                                </span>
                            </div>

                            <div className="space-y-3 p-3.5">
                                <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-[#F8F5EF] p-3">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white">
                                        {logoPreview ? (
                                            <img
                                                src={logoPreview}
                                                alt="Website logo"
                                                className="h-full w-full object-contain p-1"
                                            />
                                        ) : (
                                            <Globe size={20} className="text-[#B89559]" />
                                        )}
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate text-xs font-extrabold text-[#51232D]">
                                            {settings.siteName || "Your Website"}
                                        </p>

                                        <p className="mt-1 truncate text-[10px] text-slate-500">
                                            {settings.tagline || "Your website tagline"}
                                        </p>
                                    </div>
                                </div>

                                <div className="overflow-hidden rounded-xl border border-slate-100">
                                    <div className="bg-gradient-to-br from-[#51232D] to-[#713B45] p-4 text-white">
                                        <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[8px] font-bold uppercase tracking-wider text-[#DCC18F]">
                                            Welcome
                                        </span>

                                        <h4 className="mt-3 text-base font-extrabold leading-6">
                                            {settings.heroTitle || "Your Hero Title"}
                                        </h4>

                                        <p className="mt-1 text-[10px] font-semibold text-[#DCC18F]">
                                            {settings.heroSubtitle || "Your hero subtitle"}
                                        </p>

                                        <p className="mt-2 line-clamp-3 text-[10px] leading-5 text-white/75">
                                            {settings.heroDescription ||
                                                "Your homepage description will appear here."}
                                        </p>

                                        <span className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#DCC18F] px-3 py-2 text-[9px] font-bold text-[#51232D]">
                                            {settings.heroButtonText || "Shop Now"}
                                            <ChevronRight size={12} />
                                        </span>
                                    </div>
                                </div>

                                <div className="rounded-xl border border-slate-100 p-3">
                                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                        About Us
                                    </p>

                                    <h4 className="mt-2 text-xs font-bold text-[#51232D]">
                                        {settings.aboutTitle || "About Us"}
                                    </h4>

                                    <p className="mt-1 line-clamp-4 text-[10px] leading-5 text-slate-500">
                                        {settings.aboutDescription ||
                                            "Your about section content will appear here."}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-[#51232D] p-3.5 text-white">
                                    <p className="text-[9px] font-bold uppercase tracking-wider text-[#DCC18F]">
                                        Footer Preview
                                    </p>

                                    <p className="mt-2 line-clamp-3 text-[10px] leading-5 text-white/75">
                                        {settings.footerDescription ||
                                            "Your footer description will appear here."}
                                    </p>

                                    <p className="mt-3 border-t border-white/15 pt-3 text-[9px] text-white/60">
                                        {settings.copyright ||
                                            "© 2026 All rights reserved."}
                                    </p>
                                </div>
                            </div>
                        </section>

                        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                            <div className="flex items-center gap-2">
                                <CheckCircle2 size={15} className="text-[#51232D]" />
                                <h3 className="text-xs font-bold text-[#51232D]">
                                    Configuration Overview
                                </h3>
                            </div>

                            <div className="mt-3 space-y-1">
                                {sections.map((section) => {
                                    const Icon = section.icon;

                                    return (
                                        <div
                                            key={section.title}
                                            className="flex items-center gap-2.5 rounded-lg px-2 py-2 transition hover:bg-[#F8F5EF]"
                                        >
                                            <Icon
                                                size={13}
                                                className="shrink-0 text-[#B89559]"
                                            />

                                            <span className="text-[10px] font-medium text-slate-600">
                                                {section.title}
                                            </span>

                                            <span className="ml-auto text-emerald-500">
                                                <CheckCircle2 size={12} />
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="mt-3 border-t border-slate-100 pt-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-medium text-slate-500">
                                        Website Status
                                    </span>

                                    <span
                                        className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${
                                            settings.isActive
                                                ? "bg-emerald-50 text-emerald-600"
                                                : "bg-red-50 text-red-600"
                                        }`}
                                    >
                                        {settings.isActive ? "ACTIVE" : "INACTIVE"}
                                    </span>
                                </div>
                            </div>
                        </section>

                        <section className="rounded-2xl border border-[#DCC18F]/50 bg-[#F8F5EF] p-4">
                            <div className="flex items-center gap-2">
                                <Sparkles size={15} className="text-[#A67C3C]" />
                                <p className="text-[11px] font-bold text-[#51232D]">
                                    SEO Checklist
                                </p>
                            </div>

                            <div className="mt-3 space-y-2.5">
                                {[
                                    ["Meta title", settings.metaTitle],
                                    ["Meta description", settings.metaDescription],
                                    ["Canonical URL", settings.canonicalUrl],
                                    ["OG title", settings.ogTitle],
                                    ["OG image", settings.ogImage || ogImageFile],
                                ].map(([label, value]) => (
                                    <div
                                        key={label}
                                        className="flex items-center justify-between gap-2"
                                    >
                                        <span className="text-[10px] text-slate-600">
                                            {label}
                                        </span>

                                        {value ? (
                                            <CheckCircle2
                                                size={13}
                                                className="shrink-0 text-emerald-500"
                                            />
                                        ) : (
                                            <span className="text-[9px] font-semibold text-amber-600">
                                                Pending
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </section>

                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#51232D] px-4 text-xs font-bold text-white shadow-md shadow-[#51232D]/10 transition hover:bg-[#3e1922] disabled:opacity-60"
                        >
                            {saving ? (
                                <Loader2 size={15} className="animate-spin" />
                            ) : (
                                <Save size={15} />
                            )}

                            {saving ? "Saving Settings..." : "Save All Settings"}
                        </button>
                    </div>
                </aside>
            </div>
        </form>
    );
}
