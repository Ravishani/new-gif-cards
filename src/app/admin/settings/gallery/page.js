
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
    Layers,
    Power,
    Star,
    Tag,
    ArrowUpRight,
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
    if (Array.isArray(result?.items)) return result.items;
    if (Array.isArray(result?.data?.items)) return result.data.items;
    if (Array.isArray(result?.data)) return result.data;
    if (Array.isArray(result?.data?.data)) return result.data.data;

    return [];
}

function getImageUrl(image) {
    if (!image) return "";

    if (/^https?:\/\//i.test(image)) return image;

    return `${API_ORIGIN}/${String(image).replace(/^\/+/, "")}`;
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

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.readAsDataURL(file);

        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Unable to read image."));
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
            alt={alt || "Gift Gallery"}
            onError={() => setFailed(true)}
            className={`object-cover ${className}`}
        />
    );
}

function UploadBox({
    file,
    existingImage,
    onChange,
    onRemove,
}) {
    const inputRef = useRef(null);
    const [preview, setPreview] = useState("");

    useEffect(() => {
        if (!file) {
            setPreview(getImageUrl(existingImage));
            return;
        }

        const objectUrl = URL.createObjectURL(file);

        setPreview(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [file, existingImage]);

    return (
        <div>
            <div className="mb-2 flex items-center justify-between gap-2">
                <label className="text-[11px] font-bold text-slate-700">
                    Gallery Image <span className="text-red-500">*</span>
                </label>

                <span className="text-[9px] font-medium text-slate-400">
                    JPG, PNG, WEBP
                </span>
            </div>

            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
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
                        alt="Gift Gallery"
                        className="h-44 w-full"
                    />

                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-slate-950/65 px-3 py-2">
                        <span className="truncate text-[10px] font-medium text-white">
                            {file?.name || "Current gallery image"}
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
                    className="flex h-44 w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#DCC18F] bg-[#F8F5EF]/60 px-3 text-center transition hover:border-[#B89559] hover:bg-[#F8F5EF]"
                >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#B89559] shadow-sm">
                        <Upload size={18} />
                    </div>

                    <span className="mt-2 text-[11px] font-bold text-[#51232D]">
                        Upload Gallery Image
                    </span>

                    <span className="mt-1 text-[9px] text-slate-400">
                        Select JPG, PNG or WEBP image up to 5MB
                    </span>
                </button>
            )}
        </div>
    );
}

function GiftGalleryModal({
    open,
    item,
    saving,
    onClose,
    onSubmit,
}) {
    const [image, setImage] = useState(null);
    const [existingImage, setExistingImage] = useState("");

    const [title, setTitle] = useState("");
    const [subtitle, setSubtitle] = useState("");
    const [description, setDescription] = useState("");
    const [link, setLink] = useState("/gift-cards");
    const [label, setLabel] = useState("");
    const [tag, setTag] = useState("");
    const [offer, setOffer] = useState("");
    const [featured, setFeatured] = useState(false);
    const [status, setStatus] = useState("active");
    const [sortOrder, setSortOrder] = useState("0");

    useEffect(() => {
        if (!open) return;

        setImage(null);
        setExistingImage(item?.image || "");

        setTitle(item?.title || "");
        setSubtitle(item?.subtitle || "");
        setDescription(item?.description || "");
        setLink(item?.link || "/gift-cards");
        setLabel(item?.label || "");
        setTag(item?.tag || "");
        setOffer(item?.offer || "");
        setFeatured(Boolean(item?.featured));
        setStatus(item?.status || "active");
        setSortOrder(String(item?.sortOrder ?? 0));
    }, [open, item]);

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

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!title.trim() || !subtitle.trim() || !description.trim()) {
            Swal.fire({
                icon: "warning",
                title: "Required fields missing",
                text: "Please enter title, subtitle and description.",
                confirmButtonColor: "#51232D",
            });

            return;
        }

        if (!image && !existingImage) {
            Swal.fire({
                icon: "warning",
                title: "Gallery image required",
                text: "Please upload a gallery image.",
                confirmButtonColor: "#51232D",
            });

            return;
        }

        try {
            let imageData = existingImage;

            if (image) {
                imageData = await fileToBase64(image);
            }

            onSubmit({
                title: title.trim(),
                subtitle: subtitle.trim(),
                description: description.trim(),
                image: imageData,
                link: link.trim() || "/gift-cards",
                label: label.trim(),
                tag: tag.trim(),
                offer: offer.trim(),
                featured,
                status,
                sortOrder: Number(sortOrder) || 0,
            });
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Image Error",
                text: error.message,
                confirmButtonColor: "#51232D",
            });
        }
    };

    const inputClass =
        "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#B89559] focus:ring-2 focus:ring-[#B89559]/10";

    const labelClass =
        "mb-1.5 block text-[11px] font-bold text-slate-700";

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
                                {item ? "Edit Gift Gallery" : "Add Gift Gallery"}
                            </h2>

                            <p className="mt-0.5 text-[10px] text-slate-400">
                                Manage homepage gift collection cards.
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
                    <UploadBox
                        file={image}
                        existingImage={existingImage}
                        onChange={(file) => {
                            setImage(file);
                            setExistingImage("");
                        }}
                        onRemove={() => setImage(null)}
                    />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className={labelClass}>
                                Gallery Title <span className="text-red-500">*</span>
                            </label>

                            <input
                                type="text"
                                value={title}
                                onChange={(event) => setTitle(event.target.value)}
                                placeholder="The Perfect Gift"
                                className={inputClass}
                                required
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Subtitle <span className="text-red-500">*</span>
                            </label>

                            <input
                                type="text"
                                value={subtitle}
                                onChange={(event) => setSubtitle(event.target.value)}
                                placeholder="For every special moment"
                                className={inputClass}
                                required
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className={labelClass}>
                                Description <span className="text-red-500">*</span>
                            </label>

                            <textarea
                                value={description}
                                onChange={(event) => setDescription(event.target.value)}
                                placeholder="Write gallery description..."
                                rows={3}
                                required
                                className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#B89559] focus:ring-2 focus:ring-[#B89559]/10"
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                <LinkIcon size={12} className="mr-1 inline" />
                                Redirect Link
                            </label>

                            <input
                                type="text"
                                value={link}
                                onChange={(event) => setLink(event.target.value)}
                                placeholder="/gift-cards"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Button Label
                            </label>

                            <input
                                type="text"
                                value={label}
                                onChange={(event) => setLabel(event.target.value)}
                                placeholder="Discover Gifts"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                <Tag size={12} className="mr-1 inline" />
                                Tag
                            </label>

                            <input
                                type="text"
                                value={tag}
                                onChange={(event) => setTag(event.target.value)}
                                placeholder="MOST LOVED"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Offer Text
                            </label>

                            <input
                                type="text"
                                value={offer}
                                onChange={(event) => setOffer(event.target.value)}
                                placeholder="GIFT WITH LOVE"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Display Status
                            </label>

                            <select
                                value={status}
                                onChange={(event) => setStatus(event.target.value)}
                                className={inputClass}
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>

                        <div>
                            <label className={labelClass}>
                                Sort Order
                            </label>

                            <input
                                type="number"
                                min="0"
                                value={sortOrder}
                                onChange={(event) => setSortOrder(event.target.value)}
                                className={inputClass}
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-[#DCC18F]/50 bg-white p-3">
                                <input
                                    type="checkbox"
                                    checked={featured}
                                    onChange={(event) => setFeatured(event.target.checked)}
                                    className="h-4 w-4 accent-[#51232D]"
                                />

                                <span className="flex items-center gap-2 text-[11px] font-bold text-[#51232D]">
                                    <Star size={14} className="text-[#B89559]" />
                                    Featured Gallery Item
                                </span>
                            </label>
                        </div>
                    </div>

                    <div className="flex items-start gap-2 rounded-lg border border-[#DCC18F]/50 bg-white p-3">
                        <AlertCircle
                            size={14}
                            className="mt-0.5 shrink-0 text-[#B89559]"
                        />

                        <p className="text-[10px] leading-5 text-slate-500">
                            Featured items can be highlighted on the homepage.
                            Lower sort order values appear first.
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
                                : item
                                    ? "Update Gallery"
                                    : "Save Gallery"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function GiftGalleryPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);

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

    const fetchItems = useCallback(async (showLoader = true) => {
        try {
            if (showLoader) {
                setLoading(true);
                setError("");
            }

            const response = await fetch(`${API_URL}/gift-gallery/all`, {
                method: "GET",
                headers: getAuthHeaders(),
                cache: "no-store",
                credentials: "include",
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
                throw new Error(
                    result.message || "Unable to fetch gift gallery."
                );
            }

            setItems(getRows(result));

            return true;
        } catch (err) {
            console.error("Fetch Gift Gallery Error:", err);

            if (showLoader) {
                setItems([]);
                setError(err.message || "Something went wrong.");
            }

            return false;
        } finally {
            if (showLoader) setLoading(false);
        }
    }, [getAuthHeaders]);

    useEffect(() => {
        fetchItems();
    }, [fetchItems]);

    const openAddModal = useCallback(() => {
        setSelectedItem(null);
        setModalOpen(true);
    }, []);

    const openEditModal = useCallback((item) => {
        setSelectedItem(item);
        setModalOpen(true);
    }, []);

    const closeModal = useCallback(() => {
        if (saving) return;

        setModalOpen(false);
        setSelectedItem(null);
    }, [saving]);

    const saveItem = useCallback(async (data) => {
        try {
            setSaving(true);

            const id = selectedItem?._id || selectedItem?.id;
            const isEditing = Boolean(id);

            const response = await fetch(
                isEditing
                    ? `${API_URL}/gift-gallery/${encodeURIComponent(id)}`
                    : `${API_URL}/gift-gallery`,
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: {
                        ...getAuthHeaders(),
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(data),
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
                    `Unable to ${isEditing ? "update" : "create"} gallery.`
                );
            }

            setModalOpen(false);
            setSelectedItem(null);

            await fetchItems(false);

            await Swal.fire({
                icon: "success",
                title: isEditing ? "Gallery Updated" : "Gallery Added",
                text:
                    result.message ||
                    `Gift gallery ${isEditing ? "updated" : "added"} successfully.`,
                confirmButtonColor: "#51232D",
            });
        } catch (err) {
            console.error("Save Gift Gallery Error:", err);

            Swal.fire({
                icon: "error",
                title: "Operation Failed",
                text: err.message || "Unable to save gift gallery.",
                confirmButtonColor: "#51232D",
            });
        } finally {
            setSaving(false);
        }
    }, [selectedItem, getAuthHeaders, fetchItems]);

    const deleteItem = useCallback(async (item) => {
        const id = item?._id || item?.id;

        if (!id) {
            Swal.fire({
                icon: "error",
                title: "Invalid Gallery",
                text: "Gallery ID not found.",
                confirmButtonColor: "#51232D",
            });

            return;
        }

        const confirmation = await Swal.fire({
            title: "Delete Gift Gallery?",
            text: "This gallery item will be permanently deleted.",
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
                `${API_URL}/gift-gallery/${encodeURIComponent(id)}`,
                {
                    method: "DELETE",
                    headers: getAuthHeaders(),
                    credentials: "include",
                }
            );

            const result = await readResponse(response);

            if (
                !response.ok ||
                result.success === false ||
                result.status === false
            ) {
                throw new Error(
                    result.message || "Unable to delete gift gallery."
                );
            }

            setItems((previous) =>
                previous.filter(
                    (entry) => String(entry._id || entry.id) !== String(id)
                )
            );

            await Swal.fire({
                icon: "success",
                title: "Deleted",
                text: result.message || "Gift gallery deleted successfully.",
                confirmButtonColor: "#51232D",
            });
        } catch (err) {
            console.error("Delete Gift Gallery Error:", err);

            Swal.fire({
                icon: "error",
                title: "Delete Failed",
                text: err.message || "Unable to delete gift gallery.",
                confirmButtonColor: "#51232D",
            });
        }
    }, [getAuthHeaders]);

    const updateItemStatus = useCallback(async (item) => {
        const id = item?._id || item?.id;

        const nextStatus =
            item.status === "active" ? "inactive" : "active";

        if (!id) return;

        try {
            const response = await fetch(
                `${API_URL}/gift-gallery/${encodeURIComponent(id)}/status`,
                {
                    method: "PATCH",
                    headers: {
                        ...getAuthHeaders(),
                        "Content-Type": "application/json",
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        status: nextStatus,
                    }),
                }
            );

            const result = await readResponse(response);

            if (
                !response.ok ||
                result.success === false ||
                result.status === false
            ) {
                throw new Error(
                    result.message || "Unable to update gallery status."
                );
            }

            setItems((previous) =>
                previous.map((entry) =>
                    String(entry._id || entry.id) === String(id)
                        ? { ...entry, status: nextStatus }
                        : entry
                )
            );

            Swal.fire({
                toast: true,
                position: "top-end",
                icon: "success",
                title: `Gallery ${nextStatus}`,
                showConfirmButton: false,
                timer: 1800,
            });
        } catch (err) {
            console.error("Update Gallery Status Error:", err);

            Swal.fire({
                icon: "error",
                title: "Status Update Failed",
                text: err.message,
                confirmButtonColor: "#51232D",
            });
        }
    }, [getAuthHeaders]);

    const stats = useMemo(() => ({
        total: items.length,
        active: items.filter(
            (item) => item.status === "active"
        ).length,
        inactive: items.filter(
            (item) => item.status === "inactive"
        ).length,
        featured: items.filter(
            (item) => item.featured
        ).length,
    }), [items]);

    const tableData = useMemo(() => {
        return items.map((item, index) => ({
            ...item,
            _tableId: item._id || item.id || index,
            tableTitle: item.title || "—",
            tableTag: item.tag || "—",
            tableLink: item.link || "/gift-cards",
            tableStatus: item.status || "inactive",
            tableSortOrder: Number(item.sortOrder || 0),
            tableImage: item.image || "",
            tableFeatured: Boolean(item.featured),
            tableDate: item.createdAt,
        }));
    }, [items]);

    const columns = useMemo(() => [
        {
            id: "gallery",
            accessorKey: "tableTitle",
            header: "GALLERY ITEM",
            size: 280,
            cell: ({ row }) => {
                const item = row.original;

                return (
                    <div className="flex min-w-[230px] items-center gap-3">
                        <div className="h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-[#F8F5EF]">
                            <ImagePreview
                                src={getImageUrl(item.tableImage)}
                                alt={item.tableTitle}
                                className="h-full w-full"
                            />
                        </div>

                        <div className="min-w-0">
                            <p className="line-clamp-1 text-[11px] font-bold text-slate-800">
                                {item.tableTitle}
                            </p>

                            <p className="mt-1 truncate text-[9px] text-slate-400">
                                {item.subtitle || "No subtitle"}
                            </p>

                            <p className="mt-1 text-[9px] text-slate-400">
                                ID: {String(item._id || item.id || "—").slice(-8)}
                            </p>
                        </div>
                    </div>
                );
            },
        },
        {
            id: "tag",
            accessorKey: "tableTag",
            header: "TAG",
            size: 130,
            cell: ({ getValue }) => (
                <span className="inline-flex rounded-md bg-[#F8F5EF] px-2.5 py-1.5 text-[9px] font-bold tracking-wide text-[#51232D]">
                    {getValue()}
                </span>
            ),
        },
        {
            id: "link",
            accessorKey: "tableLink",
            header: "REDIRECT LINK",
            size: 180,
            cell: ({ getValue }) => (
                <span className="inline-flex max-w-[170px] items-center gap-1.5 truncate text-[10px] font-medium text-slate-600">
                    <LinkIcon size={12} className="shrink-0 text-[#B89559]" />
                    <span className="truncate">{getValue()}</span>
                </span>
            ),
        },
        {
            id: "sortOrder",
            accessorKey: "tableSortOrder",
            header: "ORDER",
            size: 80,
            cell: ({ getValue }) => (
                <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-md bg-[#F8F5EF] px-2 text-[10px] font-bold text-[#51232D]">
                    {getValue()}
                </span>
            ),
        },
        {
            id: "featured",
            accessorKey: "tableFeatured",
            header: "FEATURED",
            size: 100,
            cell: ({ getValue }) => (
                getValue() ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#B89559]">
                        <Star size={12} fill="currentColor" />
                        Featured
                    </span>
                ) : (
                    <span className="text-[10px] text-slate-400">
                        Standard
                    </span>
                )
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
            size: 135,
            cell: ({ row }) => {
                const item = row.original;

                return (
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={() => updateItemStatus(item)}
                            title={
                                item.tableStatus === "active"
                                    ? "Deactivate gallery"
                                    : "Activate gallery"
                            }
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition ${
                                item.tableStatus === "active"
                                    ? "text-emerald-600 hover:bg-emerald-50"
                                    : "text-slate-400 hover:bg-slate-100"
                            }`}
                        >
                            <Power size={14} />
                        </button>

                        <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            title="Edit gallery"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-[#F8F5EF] hover:text-[#51232D]"
                        >
                            <Pencil size={14} />
                        </button>

                        <button
                            type="button"
                            onClick={() => deleteItem(item)}
                            title="Delete gallery"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                );
            },
        },
    ], [openEditModal, deleteItem, updateItemStatus]);

    const exportColumns = useMemo(() => [
        { key: "tableTitle", label: "Title" },
        { key: "subtitle", label: "Subtitle" },
        { key: "tableTag", label: "Tag" },
        { key: "description", label: "Description" },
        { key: "tableLink", label: "Redirect Link" },
        { key: "label", label: "Button Label" },
        { key: "offer", label: "Offer" },
        { key: "tableFeatured", label: "Featured" },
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
            label: "Total Gallery Items",
            value: stats.total,
            icon: Layers,
            color: "text-slate-700",
            background: "bg-slate-100",
            border: "border-slate-200",
        },
        {
            label: "Active Items",
            value: stats.active,
            icon: CheckCircle2,
            color: "text-emerald-600",
            background: "bg-emerald-50",
            border: "border-emerald-100",
        },
        {
            label: "Inactive Items",
            value: stats.inactive,
            icon: Power,
            color: "text-red-600",
            background: "bg-red-50",
            border: "border-red-100",
        },
        {
            label: "Featured Items",
            value: stats.featured,
            icon: Star,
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
                            Gift Gallery Management
                        </h1>

                        <p className="mt-0.5 text-[11px] leading-5 text-slate-500 sm:text-xs">
                            Manage homepage gift gallery images, content, links and display order.
                        </p>
                    </div>
                </div>

                <div className="flex w-full gap-2 sm:w-auto">
                    <button
                        type="button"
                        onClick={() => fetchItems()}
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
                        Add Gallery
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
                    title="All Gift Gallery Items"
                    description="Manage homepage gallery cards, images, redirect links and display status."
                    columns={columns}
                    data={tableData}
                    loading={loading}
                    filterOptions={filterOptions}
                    filterKey="tableStatus"
                    searchPlaceholder="Search title, tag, link, status..."
                    emptyMessage="No gift gallery items found. Add your first gallery item."
                    pageSizeOptions={[10, 25, 50, 100]}
                    defaultPageSize={10}
                    exportFileName="tranzift-gift-gallery"
                    exportColumns={exportColumns}
                    onRefresh={fetchItems}
                />
            </div>

            <GiftGalleryModal
                open={modalOpen}
                item={selectedItem}
                saving={saving}
                onClose={closeModal}
                onSubmit={saveItem}
            />
        </div>
    );
}
