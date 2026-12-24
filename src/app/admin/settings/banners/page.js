
"use client";

import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import {
    Image as ImageIcon,
    Plus,
    Pencil,
    Trash2,
    RefreshCw,
    CheckCircle2,
    XCircle,
    AlertCircle,
    X,
    Loader2,
    Upload,
    Link as LinkIcon,
    ExternalLink,
    Monitor,
    Smartphone,
    Eye,
    Layers,
    Power,
} from "lucide-react";
import Swal from "sweetalert2";
import DataTable from "../../DataTable";

const API_URL = (() => {
    const url = (
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
    ).replace(/\/+$/, "");

    return url.endsWith("/api") ? url : `${url}/api`;
})();

const API_ORIGIN = API_URL.replace(/\/api$/, "");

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
        console.error("Admin token error:", error);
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
    if (Array.isArray(result?.banners)) return result.banners;
    if (Array.isArray(result?.data?.banners)) return result.data.banners;
    if (Array.isArray(result?.data)) return result.data;
    if (Array.isArray(result?.data?.data)) return result.data.data;

    return [];
}

function getImageUrl(path) {
    if (!path) return "";

    if (/^https?:\/\//i.test(path)) return path;

    return `${API_ORIGIN}/${String(path).replace(/^\/+/, "")}`;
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

function StatusBadge({ status }) {
    const active = String(status).toLowerCase() === "active";

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                active
                    ? "border-emerald-100 bg-emerald-50 text-emerald-700"
                    : "border-red-100 bg-red-50 text-red-600"
            }`}
        >
            <span
                className={`h-1.5 w-1.5 rounded-full ${
                    active ? "bg-emerald-500" : "bg-red-500"
                }`}
            />
            {active ? "Active" : "Inactive"}
        </span>
    );
}

function ImagePreview({ src, alt, className = "" }) {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [src]);

    if (!src || failed) {
        return (
            <div
                className={`flex items-center justify-center bg-[#F8F5EF] text-[#B89559] ${className}`}
            >
                <ImageIcon size={22} />
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt || "Banner"}
            onError={() => setFailed(true)}
            className={`object-cover ${className}`}
        />
    );
}

function UploadBox({
    title,
    description,
    icon: Icon,
    file,
    existingImage,
    onChange,
    onRemove,
    required = false,
}) {
    const inputRef = useRef(null);

    const preview = file
        ? URL.createObjectURL(file)
        : getImageUrl(existingImage);

    useEffect(() => {
        if (!file) return;

        const objectUrl = URL.createObjectURL(file);

        return () => URL.revokeObjectURL(objectUrl);
    }, [file]);

    return (
        <div className="min-w-0">
            <div className="mb-2 flex items-center justify-between gap-2">
                <label className="text-[11px] font-bold text-slate-700">
                    {title}
                    {required && <span className="ml-1 text-red-500">*</span>}
                </label>

                <span className="text-[9px] font-medium text-slate-400">
                    JPG, PNG, WEBP, AVIF
                </span>
            </div>

            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                onChange={(event) => {
                    const selectedFile = event.target.files?.[0];

                    if (selectedFile) {
                        if (selectedFile.size > 5 * 1024 * 1024) {
                            Swal.fire({
                                icon: "warning",
                                title: "File too large",
                                text: "Please select an image smaller than 5MB.",
                                confirmButtonColor: "#51232D",
                            });

                            event.target.value = "";
                            return;
                        }

                        onChange(selectedFile);
                    }

                    event.target.value = "";
                }}
            />

            {preview ? (
                <div className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <ImagePreview
                        src={preview}
                        alt={title}
                        className="h-36 w-full"
                    />

                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-slate-950/65 px-3 py-2 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                        <span className="truncate text-[10px] font-medium text-white">
                            {file?.name || "Current banner image"}
                        </span>

                        <div className="flex shrink-0 gap-1.5">
                            <button
                                type="button"
                                onClick={() => inputRef.current?.click()}
                                className="rounded-md bg-white/15 p-1.5 text-white hover:bg-white/30"
                                title="Change image"
                            >
                                <Pencil size={12} />
                            </button>

                            {file && (
                                <button
                                    type="button"
                                    onClick={onRemove}
                                    className="rounded-md bg-red-500/80 p-1.5 text-white hover:bg-red-600"
                                    title="Remove selected image"
                                >
                                    <X size={12} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="flex h-36 w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#DCC18F] bg-[#F8F5EF]/60 px-3 text-center transition hover:border-[#B89559] hover:bg-[#F8F5EF]"
                >
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#B89559] shadow-sm">
                        {Icon ? <Icon size={17} /> : <Upload size={17} />}
                    </div>

                    <span className="mt-2 text-[11px] font-bold text-[#51232D]">
                        Upload Image
                    </span>

                    <span className="mt-1 text-[9px] text-slate-400">
                        {description}
                    </span>
                </button>
            )}
        </div>
    );
}

function BannerModal({
    open,
    banner,
    saving,
    onClose,
    onSubmit,
}) {
    const [desktopImage, setDesktopImage] = useState(null);
    const [mobileImage, setMobileImage] = useState(null);
    const [alt, setAlt] = useState("");
    const [link, setLink] = useState("/");
    const [status, setStatus] = useState("active");
    const [sortOrder, setSortOrder] = useState("0");

    const [desktopExisting, setDesktopExisting] = useState("");
    const [mobileExisting, setMobileExisting] = useState("");

    useEffect(() => {
        if (!open) return;

        setDesktopImage(null);
        setMobileImage(null);
        setAlt(banner?.alt || "");
        setLink(banner?.link || "/");
        setStatus(banner?.status || "active");
        setSortOrder(String(banner?.sortOrder ?? 0));
        setDesktopExisting(banner?.desktopImage || "");
        setMobileExisting(banner?.mobileImage || "");
    }, [open, banner]);

    useEffect(() => {
        if (!open) return;

        const handleKeyDown = (event) => {
            if (event.key === "Escape" && !saving) onClose();
        };

        document.addEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "";
        };
    }, [open, saving, onClose]);

    if (!open) return null;

    const handleSubmit = (event) => {
        event.preventDefault();

        if (!banner && !desktopImage) {
            Swal.fire({
                icon: "warning",
                title: "Desktop image required",
                text: "Please upload a desktop banner image.",
                confirmButtonColor: "#51232D",
            });
            return;
        }

        if (banner && !desktopImage && !desktopExisting) {
            Swal.fire({
                icon: "warning",
                title: "Desktop image required",
                text: "Please upload a desktop banner image.",
                confirmButtonColor: "#51232D",
            });
            return;
        }

        const formData = new FormData();

        if (desktopImage) {
            formData.append("desktopImage", desktopImage);
        }

        if (mobileImage) {
            formData.append("mobileImage", mobileImage);
        }

        formData.append("alt", alt.trim() || "Website Banner");
        formData.append("link", link.trim() || "/");
        formData.append("status", status);
        formData.append("sortOrder", String(Number(sortOrder) || 0));

        onSubmit(formData);
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !saving) {
                    onClose();
                }
            }}
        >
            <div className="flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-[#F8F5EF] shadow-2xl">
                <div className="flex shrink-0 items-center justify-between border-b border-[#DCC18F]/40 bg-white px-4 py-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8F5EF] text-[#51232D]">
                            <ImageIcon size={19} />
                        </div>

                        <div>
                            <h2 className="text-sm font-bold text-[#51232D] sm:text-base">
                                {banner ? "Edit Banner" : "Add New Banner"}
                            </h2>

                            <p className="mt-0.5 text-[10px] text-slate-400">
                                Manage your website slider banner.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                        <X size={17} />
                    </button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-6"
                >
                    <div>
                        <div className="mb-3">
                            <h3 className="text-xs font-bold text-[#51232D]">
                                Banner Images
                            </h3>

                            <p className="mt-1 text-[10px] text-slate-400">
                                Upload separate images for desktop and mobile screens.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <UploadBox
                                title="Desktop Banner"
                                description="Recommended wide image"
                                icon={Monitor}
                                file={desktopImage}
                                existingImage={desktopExisting}
                                required
                                onChange={(file) => {
                                    setDesktopImage(file);
                                    setDesktopExisting("");
                                }}
                                onRemove={() => setDesktopImage(null)}
                            />

                            <UploadBox
                                title="Mobile Banner"
                                description="Recommended portrait image"
                                icon={Smartphone}
                                file={mobileImage}
                                existingImage={mobileExisting}
                                onChange={(file) => {
                                    setMobileImage(file);
                                    setMobileExisting("");
                                }}
                                onRemove={() => setMobileImage(null)}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <label className="mb-1.5 block text-[11px] font-bold text-slate-700">
                                Banner Alt Text
                            </label>

                            <input
                                type="text"
                                value={alt}
                                onChange={(event) => setAlt(event.target.value)}
                                placeholder="Enter banner description"
                                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#B89559] focus:ring-2 focus:ring-[#B89559]/10"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                                <LinkIcon size={13} />
                                Redirect Link
                            </label>

                            <input
                                type="text"
                                value={link}
                                onChange={(event) => setLink(event.target.value)}
                                placeholder="/collections/example"
                                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#B89559] focus:ring-2 focus:ring-[#B89559]/10"
                            />

                            <p className="mt-1 text-[9px] text-slate-400">
                                Example: /collections/westside
                            </p>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-[11px] font-bold text-slate-700">
                                Display Status
                            </label>

                            <select
                                value={status}
                                onChange={(event) => setStatus(event.target.value)}
                                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-[#B89559]"
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-[11px] font-bold text-slate-700">
                                Sort Order
                            </label>

                            <input
                                type="number"
                                min="0"
                                value={sortOrder}
                                onChange={(event) =>
                                    setSortOrder(event.target.value)
                                }
                                placeholder="0"
                                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-[#B89559]"
                            />
                        </div>
                    </div>

                    <div className="flex items-start gap-2 rounded-lg border border-[#DCC18F]/50 bg-white p-3">
                        <AlertCircle
                            size={14}
                            className="mt-0.5 shrink-0 text-[#B89559]"
                        />

                        <p className="text-[10px] leading-5 text-slate-500">
                            Desktop image is required. Mobile image is optional.
                            Lower sort order values appear first in the slider.
                        </p>
                    </div>

                    <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="h-10 rounded-lg border border-slate-200 bg-white px-5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#51232D] px-6 text-xs font-bold text-white transition hover:bg-[#3e1922] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? (
                                <Loader2 size={14} className="animate-spin" />
                            ) : (
                                <CheckCircle2 size={14} />
                            )}

                            {saving
                                ? "Saving..."
                                : banner
                                    ? "Update Banner"
                                    : "Save Banner"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function BannersPage() {
    const [banners, setBanners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [selectedBanner, setSelectedBanner] = useState(null);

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

    const fetchBanners = useCallback(async (showLoader = true) => {
        try {
            if (showLoader) {
                setLoading(true);
                setError("");
            }

            const response = await fetch(`${API_URL}/banners/admin/all`, {
                method: "GET",
                headers: getAuthHeaders(),
                cache: "no-store",
            });

            const result = await readResponse(response);

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    "Admin session is invalid or expired. Please login again."
                );
            }

            if (
                !response.ok ||
                result.success === false ||
                result.status === false
            ) {
                throw new Error(result.message || "Unable to fetch banners.");
            }

            setBanners(getRows(result));
            return true;
        } catch (err) {
            console.error("Fetch Banners Error:", err);

            if (showLoader) {
                setBanners([]);
                setError(err.message || "Something went wrong.");
            }

            return false;
        } finally {
            if (showLoader) setLoading(false);
        }
    }, [getAuthHeaders]);

    useEffect(() => {
        fetchBanners();
    }, [fetchBanners]);

    const openAddModal = useCallback(() => {
        setSelectedBanner(null);
        setModalOpen(true);
    }, []);

    const openEditModal = useCallback((banner) => {
        setSelectedBanner(banner);
        setModalOpen(true);
    }, []);

    const closeModal = useCallback(() => {
        if (saving) return;

        setModalOpen(false);
        setSelectedBanner(null);
    }, [saving]);

    const saveBanner = useCallback(async (formData) => {
        try {
            setSaving(true);

            const isEditing = Boolean(selectedBanner?._id || selectedBanner?.id);
            const id = selectedBanner?._id || selectedBanner?.id;

            const response = await fetch(
                isEditing
                    ? `${API_URL}/banners/admin/${encodeURIComponent(id)}`
                    : `${API_URL}/banners/admin`,
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: getAuthHeaders(),
                    body: formData,
                    credentials: "include",
                }
            );

            const result = await readResponse(response);

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    "Admin session is invalid or expired. Please login again."
                );
            }

            if (
                !response.ok ||
                result.success === false ||
                result.status === false
            ) {
                throw new Error(
                    result.message ||
                    `Unable to ${isEditing ? "update" : "create"} banner.`
                );
            }

            setModalOpen(false);
            setSelectedBanner(null);

            await fetchBanners(false);

            await Swal.fire({
                icon: "success",
                title: isEditing ? "Banner Updated" : "Banner Added",
                text:
                    result.message ||
                    `Banner ${isEditing ? "updated" : "added"} successfully.`,
                confirmButtonColor: "#51232D",
            });
        } catch (err) {
            console.error("Save Banner Error:", err);

            Swal.fire({
                icon: "error",
                title: "Operation Failed",
                text: err.message || "Unable to save banner.",
                confirmButtonColor: "#51232D",
            });
        } finally {
            setSaving(false);
        }
    }, [selectedBanner, getAuthHeaders, fetchBanners]);

    const deleteBanner = useCallback(async (banner) => {
        const id = banner?._id || banner?.id;

        if (!id) {
            Swal.fire({
                icon: "error",
                title: "Invalid Banner",
                text: "Banner ID not found.",
                confirmButtonColor: "#51232D",
            });
            return;
        }

        const confirmation = await Swal.fire({
            title: "Delete Banner?",
            text: "This banner will be permanently deleted.",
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
            const response = await fetch(
                `${API_URL}/banners/admin/${encodeURIComponent(id)}`,
                {
                    method: "DELETE",
                    headers: getAuthHeaders(),
                    credentials: "include",
                }
            );

            const result = await readResponse(response);

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    "Admin session is invalid or expired. Please login again."
                );
            }

            if (
                !response.ok ||
                result.success === false ||
                result.status === false
            ) {
                throw new Error(result.message || "Unable to delete banner.");
            }

            setBanners((previous) =>
                previous.filter(
                    (item) =>
                        String(item._id || item.id) !== String(id)
                )
            );

            await Swal.fire({
                icon: "success",
                title: "Deleted",
                text: result.message || "Banner deleted successfully.",
                confirmButtonColor: "#51232D",
            });
        } catch (err) {
            console.error("Delete Banner Error:", err);

            Swal.fire({
                icon: "error",
                title: "Delete Failed",
                text: err.message || "Unable to delete banner.",
                confirmButtonColor: "#51232D",
            });
        }
    }, [getAuthHeaders]);

    const stats = useMemo(() => ({
        total: banners.length,
        active: banners.filter(
            (banner) => banner.status === "active"
        ).length,
        inactive: banners.filter(
            (banner) => banner.status === "inactive"
        ).length,
    }), [banners]);

    const tableData = useMemo(() => {
        return banners.map((banner, index) => ({
            ...banner,
            _tableId: banner._id || banner.id || index,
            tableAlt: banner.alt || "Website Banner",
            tableLink: banner.link || "/",
            tableStatus: banner.status || "inactive",
            tableSortOrder: Number(banner.sortOrder || 0),
            tableDesktopImage: banner.desktopImage || "",
            tableMobileImage: banner.mobileImage || "",
            tableDate: banner.createdAt,
        }));
    }, [banners]);

    const columns = useMemo(() => [
        {
            id: "banner",
            accessorKey: "tableAlt",
            header: "BANNER",
            size: 260,
            cell: ({ row }) => {
                const banner = row.original;

                return (
                    <div className="flex min-w-[210px] items-center gap-3">
                        <div className="h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-[#F8F5EF]">
                            <ImagePreview
                                src={getImageUrl(banner.tableDesktopImage)}
                                alt={banner.tableAlt}
                                className="h-full w-full"
                            />
                        </div>

                        <div className="min-w-0">
                            <p className="line-clamp-2 text-[11px] font-bold text-slate-800">
                                {banner.tableAlt}
                            </p>

                            <p className="mt-1 text-[9px] text-slate-400">
                                ID: {String(banner._id || banner.id || "—").slice(-8)}
                            </p>
                        </div>
                    </div>
                );
            },
        },
        {
            id: "link",
            accessorKey: "tableLink",
            header: "REDIRECT LINK",
            size: 190,
            cell: ({ getValue }) => (
                <span className="inline-flex max-w-[180px] items-center gap-1.5 truncate text-[10px] font-medium text-slate-600">
                    <LinkIcon size={12} className="shrink-0 text-[#B89559]" />
                    <span className="truncate">{getValue() || "/"}</span>
                </span>
            ),
        },
        {
            id: "mobileImage",
            accessorKey: "tableMobileImage",
            header: "MOBILE IMAGE",
            size: 120,
            cell: ({ getValue }) => (
                getValue() ? (
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-emerald-600">
                        <CheckCircle2 size={13} />
                        Uploaded
                    </span>
                ) : (
                    <span className="text-[10px] text-slate-400">
                        Not added
                    </span>
                )
            ),
        },
        {
            id: "sortOrder",
            accessorKey: "tableSortOrder",
            header: "SORT ORDER",
            size: 100,
            cell: ({ getValue }) => (
                <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-md bg-[#F8F5EF] px-2 text-[10px] font-bold text-[#51232D]">
                    {getValue()}
                </span>
            ),
        },
        {
            id: "status",
            accessorKey: "tableStatus",
            header: "STATUS",
            size: 110,
            cell: ({ getValue }) => (
                <StatusBadge status={getValue()} />
            ),
        },
        {
            id: "date",
            accessorKey: "tableDate",
            header: "CREATED",
            size: 120,
            cell: ({ getValue }) => (
                <span className="whitespace-nowrap text-[10px] text-slate-500">
                    {formatDate(getValue())}
                </span>
            ),
        },
        {
            id: "actions",
            header: "ACTIONS",
            enableSorting: false,
            size: 105,
            cell: ({ row }) => {
                const banner = row.original;

                return (
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={() => openEditModal(banner)}
                            title="Edit banner"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-[#F8F5EF] hover:text-[#51232D]"
                        >
                            <Pencil size={14} />
                        </button>

                        <button
                            type="button"
                            onClick={() => deleteBanner(banner)}
                            title="Delete banner"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                );
            },
        },
    ], [openEditModal, deleteBanner]);

    const exportColumns = useMemo(() => [
        { key: "tableAlt", label: "Banner Alt Text" },
        { key: "tableLink", label: "Redirect Link" },
        { key: "tableStatus", label: "Status" },
        { key: "tableSortOrder", label: "Sort Order" },
        { key: "tableDate", label: "Created Date" },
    ], []);

    const filterOptions = useMemo(() => [
        { label: "All Status", value: "all" },
        { label: "Active", value: "active" },
        { label: "Inactive", value: "inactive" },
    ], []);

    const statCards = [
        {
            label: "Total Banners",
            value: stats.total,
            icon: Layers,
            color: "text-slate-700",
            background: "bg-slate-100",
            border: "border-slate-200",
        },
        {
            label: "Active Banners",
            value: stats.active,
            icon: CheckCircle2,
            color: "text-emerald-600",
            background: "bg-emerald-50",
            border: "border-emerald-100",
        },
        {
            label: "Inactive Banners",
            value: stats.inactive,
            icon: Power,
            color: "text-red-600",
            background: "bg-red-50",
            border: "border-red-100",
        },
        {
            label: "Slider Images",
            value: banners.filter((banner) => banner.desktopImage).length,
            icon: ImageIcon,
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
                        <ImageIcon size={19} />
                    </div>

                    <div className="min-w-0">
                        <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                            Banner Management
                        </h1>

                        <p className="mt-0.5 text-[11px] leading-5 text-slate-500 sm:text-xs">
                            Add and manage desktop and mobile website banners.
                        </p>
                    </div>
                </div>

                <div className="flex w-full gap-2 sm:w-auto">
                    <button
                        type="button"
                        onClick={() => fetchBanners()}
                        disabled={loading}
                        className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 transition hover:border-[#B89559] hover:bg-[#F8F5EF] hover:text-[#51232D] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                    >
                        <RefreshCw
                            size={14}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={openAddModal}
                        className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#51232D] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#3e1922] sm:flex-none"
                    >
                        <Plus size={15} />
                        Add Banner
                    </button>
                </div>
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

            <div className="w-full min-w-0">
                <DataTable
                    title="All Banners"
                    description="Manage homepage slider banners, images, links and display status."
                    columns={columns}
                    data={tableData}
                    loading={loading}
                    filterOptions={filterOptions}
                    filterKey="tableStatus"
                    searchPlaceholder="Search banner, link, status..."
                    emptyMessage="No banners found. Add your first banner."
                    pageSizeOptions={[10, 25, 50, 100]}
                    defaultPageSize={10}
                    exportFileName="tranzift-banners"
                    exportColumns={exportColumns}
                    onRefresh={fetchBanners}
                />
            </div>

            <BannerModal
                open={modalOpen}
                banner={selectedBanner}
                saving={saving}
                onClose={closeModal}
                onSubmit={saveBanner}
            />
        </div>
    );
}
