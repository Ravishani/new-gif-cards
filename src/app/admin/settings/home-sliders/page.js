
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
    Monitor,
    ExternalLink,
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
    if (Array.isArray(result?.sliders)) return result.sliders;
    if (Array.isArray(result?.data?.sliders)) return result.data.sliders;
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
            alt={alt || "Home Slider"}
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
                    Slider Image <span className="text-red-500">*</span>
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
                        alt="Home Slider"
                        className="h-44 w-full"
                    />

                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-slate-950/65 px-3 py-2 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                        <span className="truncate text-[10px] font-medium text-white">
                            {file?.name || "Current slider image"}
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
                        Upload Slider Image
                    </span>

                    <span className="mt-1 text-[9px] text-slate-400">
                        Select JPG, PNG or WEBP image up to 5MB
                    </span>
                </button>
            )}
        </div>
    );
}

function HomeSliderModal({
    open,
    slider,
    saving,
    onClose,
    onSubmit,
}) {
    const [image, setImage] = useState(null);
    const [existingImage, setExistingImage] = useState("");
    const [alt, setAlt] = useState("");
    const [link, setLink] = useState("/gift-cards");
    const [status, setStatus] = useState("active");
    const [sortOrder, setSortOrder] = useState("0");

    useEffect(() => {
        if (!open) return;

        setImage(null);
        setExistingImage(slider?.image || "");
        setAlt(slider?.alt || "");
        setLink(slider?.link || "/gift-cards");
        setStatus(slider?.status || "active");
        setSortOrder(String(slider?.sortOrder ?? 0));
    }, [open, slider]);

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

        if (!slider && !image) {
            Swal.fire({
                icon: "warning",
                title: "Slider image required",
                text: "Please upload a slider image.",
                confirmButtonColor: "#51232D",
            });
            return;
        }

        if (slider && !image && !existingImage) {
            Swal.fire({
                icon: "warning",
                title: "Slider image required",
                text: "Please upload a slider image.",
                confirmButtonColor: "#51232D",
            });
            return;
        }

        const formData = new FormData();

        if (image) {
            formData.append("image", image);
        }

        formData.append("alt", alt.trim() || "Gift Card Slider");
        formData.append("link", link.trim() || "/gift-cards");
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
            <div className="flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-[#F8F5EF] shadow-2xl">
                <div className="flex shrink-0 items-center justify-between border-b border-[#DCC18F]/40 bg-white px-4 py-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8F5EF] text-[#51232D]">
                            <ImageIcon size={19} />
                        </div>

                        <div>
                            <h2 className="text-sm font-bold text-[#51232D] sm:text-base">
                                {slider ? "Edit Home Slider" : "Add Home Slider"}
                            </h2>

                            <p className="mt-0.5 text-[10px] text-slate-400">
                                Manage homepage gift card slider items.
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
                        <div className="sm:col-span-2">
                            <label className="mb-1.5 block text-[11px] font-bold text-slate-700">
                                Image Alt Text
                            </label>

                            <input
                                type="text"
                                value={alt}
                                onChange={(event) => setAlt(event.target.value)}
                                placeholder="Gift card promotional slider"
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
                                placeholder="/gift-cards"
                                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#B89559] focus:ring-2 focus:ring-[#B89559]/10"
                            />

                            <p className="mt-1 text-[9px] text-slate-400">
                                Example: /gift-cards or /gift-cards/amazon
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
                                onChange={(event) => setSortOrder(event.target.value)}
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
                            Upload the image used in the homepage slider.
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
                                : slider
                                    ? "Update Slider"
                                    : "Save Slider"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function HomeSlidersPage() {
    const [sliders, setSliders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [selectedSlider, setSelectedSlider] = useState(null);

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

    const fetchSliders = useCallback(async (showLoader = true) => {
        try {
            if (showLoader) {
                setLoading(true);
                setError("");
            }

            const response = await fetch(`${API_URL}/home-sliders`, {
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
                    result.message || "Unable to fetch home sliders."
                );
            }

            setSliders(getRows(result));
            return true;
        } catch (err) {
            console.error("Fetch Home Sliders Error:", err);

            if (showLoader) {
                setSliders([]);
                setError(err.message || "Something went wrong.");
            }

            return false;
        } finally {
            if (showLoader) setLoading(false);
        }
    }, [getAuthHeaders]);

    useEffect(() => {
        fetchSliders();
    }, [fetchSliders]);

    const openAddModal = useCallback(() => {
        setSelectedSlider(null);
        setModalOpen(true);
    }, []);

    const openEditModal = useCallback((slider) => {
        setSelectedSlider(slider);
        setModalOpen(true);
    }, []);

    const closeModal = useCallback(() => {
        if (saving) return;

        setModalOpen(false);
        setSelectedSlider(null);
    }, [saving]);

    const saveSlider = useCallback(async (formData) => {
        try {
            setSaving(true);

            const id = selectedSlider?._id || selectedSlider?.id;
            const isEditing = Boolean(id);

            const response = await fetch(
                isEditing
                    ? `${API_URL}/home-sliders/${encodeURIComponent(id)}`
                    : `${API_URL}/home-sliders`,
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
                    `Unable to ${isEditing ? "update" : "create"} slider.`
                );
            }

            setModalOpen(false);
            setSelectedSlider(null);

            await fetchSliders(false);

            await Swal.fire({
                icon: "success",
                title: isEditing ? "Slider Updated" : "Slider Added",
                text:
                    result.message ||
                    `Home slider ${isEditing ? "updated" : "added"} successfully.`,
                confirmButtonColor: "#51232D",
            });
        } catch (err) {
            console.error("Save Home Slider Error:", err);

            Swal.fire({
                icon: "error",
                title: "Operation Failed",
                text: err.message || "Unable to save home slider.",
                confirmButtonColor: "#51232D",
            });
        } finally {
            setSaving(false);
        }
    }, [selectedSlider, getAuthHeaders, fetchSliders]);

    const deleteSlider = useCallback(async (slider) => {
        const id = slider?._id || slider?.id;

        if (!id) {
            Swal.fire({
                icon: "error",
                title: "Invalid Slider",
                text: "Slider ID not found.",
                confirmButtonColor: "#51232D",
            });
            return;
        }

        const confirmation = await Swal.fire({
            title: "Delete Home Slider?",
            text: "This slider will be permanently deleted.",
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
                `${API_URL}/home-sliders/${encodeURIComponent(id)}`,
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
                throw new Error(
                    result.message || "Unable to delete home slider."
                );
            }

            setSliders((previous) =>
                previous.filter(
                    (item) => String(item._id || item.id) !== String(id)
                )
            );

            await Swal.fire({
                icon: "success",
                title: "Deleted",
                text: result.message || "Home slider deleted successfully.",
                confirmButtonColor: "#51232D",
            });
        } catch (err) {
            console.error("Delete Home Slider Error:", err);

            Swal.fire({
                icon: "error",
                title: "Delete Failed",
                text: err.message || "Unable to delete home slider.",
                confirmButtonColor: "#51232D",
            });
        }
    }, [getAuthHeaders]);

    const updateSliderStatus = useCallback(async (slider) => {
        const id = slider?._id || slider?.id;
        const nextStatus =
            slider.status === "active" ? "inactive" : "active";

        if (!id) return;

        try {
            const response = await fetch(
                `${API_URL}/home-sliders/${encodeURIComponent(id)}/status`,
                {
                    method: "PATCH",
                    headers: {
                        ...getAuthHeaders(),
                        "Content-Type": "application/json",
                    },
                    credentials: "include",
                    body: JSON.stringify({ status: nextStatus }),
                }
            );

            const result = await readResponse(response);

            if (
                !response.ok ||
                result.success === false ||
                result.status === false
            ) {
                throw new Error(
                    result.message || "Unable to update slider status."
                );
            }

            setSliders((previous) =>
                previous.map((item) =>
                    String(item._id || item.id) === String(id)
                        ? { ...item, status: nextStatus }
                        : item
                )
            );

            Swal.fire({
                toast: true,
                position: "top-end",
                icon: "success",
                title: `Slider ${nextStatus}`,
                showConfirmButton: false,
                timer: 1800,
            });
        } catch (err) {
            console.error("Update Slider Status Error:", err);

            Swal.fire({
                icon: "error",
                title: "Status Update Failed",
                text: err.message,
                confirmButtonColor: "#51232D",
            });
        }
    }, [getAuthHeaders]);

    const stats = useMemo(() => ({
        total: sliders.length,
        active: sliders.filter(
            (slider) => slider.status === "active"
        ).length,
        inactive: sliders.filter(
            (slider) => slider.status === "inactive"
        ).length,
    }), [sliders]);

    const tableData = useMemo(() => {
        return sliders.map((slider, index) => ({
            ...slider,
            _tableId: slider._id || slider.id || index,
            tableAlt: slider.alt || "Gift Card Slider",
            tableLink: slider.link || "/gift-cards",
            tableStatus: slider.status || "inactive",
            tableSortOrder: Number(slider.sortOrder || 0),
            tableImage: slider.image || "",
            tableDate: slider.createdAt,
        }));
    }, [sliders]);

    const columns = useMemo(() => [
        {
            id: "slider",
            accessorKey: "tableAlt",
            header: "SLIDER",
            size: 270,
            cell: ({ row }) => {
                const slider = row.original;

                return (
                    <div className="flex min-w-[220px] items-center gap-3">
                        <div className="h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-[#F8F5EF]">
                            <ImagePreview
                                src={getImageUrl(slider.tableImage)}
                                alt={slider.tableAlt}
                                className="h-full w-full"
                            />
                        </div>

                        <div className="min-w-0">
                            <p className="line-clamp-2 text-[11px] font-bold text-slate-800">
                                {slider.tableAlt}
                            </p>

                            <p className="mt-1 text-[9px] text-slate-400">
                                ID: {String(slider._id || slider.id || "—").slice(-8)}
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
                    <span className="truncate">{getValue() || "/gift-cards"}</span>
                </span>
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
            size: 135,
            cell: ({ row }) => {
                const slider = row.original;

                return (
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={() => updateSliderStatus(slider)}
                            title={
                                slider.tableStatus === "active"
                                    ? "Deactivate slider"
                                    : "Activate slider"
                            }
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition ${
                                slider.tableStatus === "active"
                                    ? "text-emerald-600 hover:bg-emerald-50"
                                    : "text-slate-400 hover:bg-slate-100"
                            }`}
                        >
                            <Power size={14} />
                        </button>

                        <button
                            type="button"
                            onClick={() => openEditModal(slider)}
                            title="Edit slider"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-[#F8F5EF] hover:text-[#51232D]"
                        >
                            <Pencil size={14} />
                        </button>

                        <button
                            type="button"
                            onClick={() => deleteSlider(slider)}
                            title="Delete slider"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                );
            },
        },
    ], [openEditModal, deleteSlider, updateSliderStatus]);

    const exportColumns = useMemo(() => [
        { key: "tableAlt", label: "Slider Alt Text" },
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
            label: "Total Sliders",
            value: stats.total,
            icon: Layers,
            color: "text-slate-700",
            background: "bg-slate-100",
            border: "border-slate-200",
        },
        {
            label: "Active Sliders",
            value: stats.active,
            icon: CheckCircle2,
            color: "text-emerald-600",
            background: "bg-emerald-50",
            border: "border-emerald-100",
        },
        {
            label: "Inactive Sliders",
            value: stats.inactive,
            icon: Power,
            color: "text-red-600",
            background: "bg-red-50",
            border: "border-red-100",
        },
        {
            label: "Slider Images",
            value: sliders.filter((slider) => slider.image).length,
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
                            Home Slider Management
                        </h1>

                        <p className="mt-0.5 text-[11px] leading-5 text-slate-500 sm:text-xs">
                            Manage homepage gift card slider images, links and order.
                        </p>
                    </div>
                </div>

                <div className="flex w-full gap-2 sm:w-auto">
                    <button
                        type="button"
                        onClick={() => fetchSliders()}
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
                        Add Slider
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
                    title="All Home Sliders"
                    description="Manage homepage gift card slider images, redirect links and display status."
                    columns={columns}
                    data={tableData}
                    loading={loading}
                    filterOptions={filterOptions}
                    filterKey="tableStatus"
                    searchPlaceholder="Search slider, link, status..."
                    emptyMessage="No home sliders found. Add your first slider."
                    pageSizeOptions={[10, 25, 50, 100]}
                    defaultPageSize={10}
                    exportFileName="tranzift-home-sliders"
                    exportColumns={exportColumns}
                    onRefresh={fetchSliders}
                />
            </div>

            <HomeSliderModal
                open={modalOpen}
                slider={selectedSlider}
                saving={saving}
                onClose={closeModal}
                onSubmit={saveSlider}
            />
        </div>
    );
}
