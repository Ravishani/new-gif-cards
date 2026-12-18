
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import {
    Layers3,
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Check,
    RefreshCw,
    Package,
    Image as ImageIcon,
    ChevronDown,
    ChevronUp,
    AlertCircle,
    CheckCircle2,
    Save,
    ShoppingBag,
    FolderOpen,
    Tag,
    ShieldCheck,
    Sparkles,
} from "lucide-react";

const API_URL = (() => {
    const url = (
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
    ).replace(/\/+$/, "");

    return url.endsWith("/api") ? url : `${url}/api`;
})();

const inputClass =
    "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#B89559] focus:ring-2 focus:ring-[#B89559]/15";

const primaryButton =
    "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#51232D] px-4 text-xs font-semibold text-white transition hover:bg-[#3D1921] disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
    "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600 transition hover:border-[#B89559] hover:bg-[#F8F5EF] hover:text-[#51232D] disabled:cursor-not-allowed disabled:opacity-50";

const showAlert = (options) => {
    return Swal.fire({
        buttonsStyling: false,
        customClass: {
            popup: "rounded-2xl",
            title: "text-lg font-bold text-slate-900",
            htmlContainer: "text-xs text-slate-500",
            confirmButton:
                "inline-flex items-center justify-center rounded-lg bg-[#51232D] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#3D1921] mx-1",
            cancelButton:
                "inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 mx-1",
        },
        ...options,
    });
};

function getToken() {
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
    return String(product?._id || product?.id || "");
}

function getProductName(product) {
    return (
        product?.name ||
        product?.product_name ||
        product?.productName ||
        "Unnamed Product"
    );
}

function getProductSku(product) {
    return product?.sku || product?.product_sku || "—";
}

function getProductImage(product) {
    return (
        product?.images?.base ||
        product?.images?.mobile ||
        product?.images?.small ||
        product?.images?.thumbnail ||
        product?.brand_logo ||
        product?.brandLogo ||
        product?.image ||
        ""
    );
}

function getCategoryId(category) {
    return String(category?._id || category?.id || "");
}

function getCategoryProducts(category) {
    if (!Array.isArray(category?.productIds)) return [];

    return category.productIds.map((item) =>
        String(
            typeof item === "object"
                ? item?._id || item?.id
                : item
        )
    );
}

function ProductImage({ product, size = "h-11 w-11" }) {
    const [failed, setFailed] = useState(false);
    const image = getProductImage(product);

    useEffect(() => {
        setFailed(false);
    }, [image]);

    return (
        <div className={`${size} flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50`}>
            {image && !failed ? (
                <img
                    src={image}
                    alt={getProductName(product)}
                    className="h-full w-full object-contain p-1"
                    onError={() => setFailed(true)}
                />
            ) : (
                <ImageIcon size={18} className="text-slate-400" />
            )}
        </div>
    );
}

export default function CategoriesPage() {
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);

    const [categoryName, setCategoryName] = useState("");
    const [description, setDescription] = useState("");
    const [selectedProducts, setSelectedProducts] = useState([]);

    const [productSearch, setProductSearch] = useState("");
    const [categorySearch, setCategorySearch] = useState("");
    const [expandedCategory, setExpandedCategory] = useState("");

    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const getHeaders = useCallback((json = false) => {
        const token = getToken();

        if (!token) {
            throw new Error("Admin token not found. Please login again.");
        }

        return {
            Accept: "application/json",
            ...(json ? { "Content-Type": "application/json" } : {}),
            Authorization: `Bearer ${token}`,
        };
    }, []);

    const request = useCallback(async (url, options = {}) => {
        const response = await fetch(url, {
            ...options,
            headers: {
                ...getHeaders(Boolean(options.body)),
                ...options.headers,
            },
            cache: "no-store",
        });

        const result = await readResponse(response);

        if (response.status === 401 || response.status === 403) {
            throw new Error("Admin session expired. Please login again.");
        }

        if (
            !response.ok ||
            result.success === false ||
            result.status === false
        ) {
            throw new Error(result.message || "Request failed.");
        }

        return result;
    }, [getHeaders]);

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [categoryResult, productResult] = await Promise.all([
                request(`${API_URL}/categories`),
                request(`${API_URL}/woohoo/products?page=1&limit=1000`),
            ]);

            const categoryList = getRows(categoryResult, "categories");
            const productList = getRows(productResult, "products");

            setCategories(categoryList);
            setProducts(productList);
        } catch (err) {
            console.error("Fetch Data Error:", err);
            setError(err.message || "Unable to load categories and products.");
        } finally {
            setLoading(false);
        }
    }, [request]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const resetForm = () => {
        setEditingCategory(null);
        setCategoryName("");
        setDescription("");
        setSelectedProducts([]);
        setProductSearch("");
        setError("");
    };

    const openAddModal = () => {
        resetForm();
        setModalOpen(true);
    };

    const openEditModal = (category) => {
        setEditingCategory(category);
        setCategoryName(category.name || "");
        setDescription(category.description || "");
        setSelectedProducts(getCategoryProducts(category));
        setProductSearch("");
        setError("");
        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;

        setModalOpen(false);
        resetForm();
    };

    const toggleProduct = (id) => {
        setSelectedProducts((previous) =>
            previous.includes(id)
                ? previous.filter((item) => item !== id)
                : [...previous, id]
        );
    };

    const filteredProducts = useMemo(() => {
        const search = productSearch.toLowerCase().trim();

        return products.filter((product) => {
            if (!search) return true;

            return (
                getProductName(product).toLowerCase().includes(search) ||
                getProductSku(product).toLowerCase().includes(search) ||
                String(product.brand_name || "").toLowerCase().includes(search)
            );
        });
    }, [products, productSearch]);

    const saveCategory = async (event) => {
        event.preventDefault();

        if (!categoryName.trim()) {
            setError("Please enter category name.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setNotice("");

            const isEditing = Boolean(editingCategory);

            const payload = {
                name: categoryName.trim(),
                description: description.trim(),
                productIds: selectedProducts,
            };

            let result;

            if (isEditing) {
                const id = getCategoryId(editingCategory);

                result = await request(`${API_URL}/categories/${id}`, {
                    method: "PUT",
                    body: JSON.stringify(payload),
                });
            } else {
                result = await request(`${API_URL}/categories`, {
                    method: "POST",
                    body: JSON.stringify(payload),
                });
            }

            setModalOpen(false);
            resetForm();

            await fetchData();

            setNotice(
                result.message ||
                (isEditing
                    ? "Category updated successfully."
                    : "Category created successfully.")
            );

            await showAlert({
                icon: "success",
                title: isEditing
                    ? "Category Updated!"
                    : "Category Created!",
                text: result.message ||
                    (isEditing
                        ? "Your category has been updated successfully."
                        : "Your new category has been created successfully."),
                confirmButtonText: "Great!",
                showConfirmButton: true,
            });

        } catch (err) {
            console.error("Save Category Error:", err);

            setError(err.message || "Unable to save category.");

            showAlert({
                icon: "error",
                title: "Something Went Wrong",
                text: err.message || "Unable to save category.",
                confirmButtonText: "Okay",
            });
        } finally {
            setSaving(false);
        }
    };

    const deleteCategory = async (category) => {
        const id = getCategoryId(category);

        if (!id || deleting) return;

        const confirmation = await showAlert({
            icon: "warning",
            title: "Delete Category?",
            html: `
                <div class="text-center">
                    <p class="text-sm text-slate-500 mb-4">
                        Are you sure you want to delete this category?
                    </p>

                    <div class="mx-auto max-w-xs rounded-xl border border-red-100 bg-red-50 px-4 py-3">
                        <div class="flex items-center justify-center gap-2 text-red-600">
                            <span class="font-bold text-sm">
                                ${category.name.replace(/[&<>"']/g, (char) => ({
                                    "&": "&amp;",
                                    "<": "&lt;",
                                    ">": "&gt;",
                                    '"': "&quot;",
                                    "'": "&#039;",
                                })[char])}
                            </span>
                        </div>
                    </div>

                    <p class="mt-4 text-[11px] text-slate-400">
                        This action cannot be undone. Products will be unassigned from this category.
                    </p>
                </div>
            `,
            showCancelButton: true,
            confirmButtonText: "Yes, Delete",
            cancelButtonText: "Cancel",
            reverseButtons: true,
            focusCancel: true,
            iconColor: "#dc2626",
        });

        if (!confirmation.isConfirmed) return;

        try {
            setDeleting(id);
            setError("");
            setNotice("");

            Swal.fire({
                title: "Deleting Category...",
                text: "Please wait while we delete the category.",
                allowOutsideClick: false,
                allowEscapeKey: false,
                showConfirmButton: false,
                didOpen: () => {
                    Swal.showLoading();
                },
            });

            const result = await request(
                `${API_URL}/categories/${id}`,
                { method: "DELETE" }
            );

            setCategories((previous) =>
                previous.filter((item) => getCategoryId(item) !== id)
            );

            if (expandedCategory === id) {
                setExpandedCategory("");
            }

            setNotice(result.message || "Category deleted successfully.");

            await showAlert({
                icon: "success",
                title: "Deleted Successfully!",
                text: result.message ||
                    `"${category.name}" has been deleted successfully.`,
                confirmButtonText: "Done",
                timer: 2200,
                timerProgressBar: true,
            });

        } catch (err) {
            console.error("Delete Category Error:", err);

            setError(err.message || "Unable to delete category.");

            await showAlert({
                icon: "error",
                title: "Delete Failed!",
                text: err.message || "Unable to delete category.",
                confirmButtonText: "Okay",
            });
        } finally {
            setDeleting("");
        }
    };

    const toggleExpand = (id) => {
        setExpandedCategory((previous) =>
            previous === id ? "" : id
        );
    };

    const categoryProducts = (category) => {
        const ids = getCategoryProducts(category);

        return products.filter((product) =>
            ids.includes(getProductId(product))
        );
    };

    const totalAssigned = useMemo(
        () => categories.reduce(
            (total, category) =>
                total + getCategoryProducts(category).length,
            0
        ),
        [categories]
    );

    const filteredCategories = useMemo(() => {
        const search = categorySearch.toLowerCase().trim();

        if (!search) return categories;

        return categories.filter((category) =>
            `${category.name || ""} ${category.description || ""}`
                .toLowerCase()
                .includes(search)
        );
    }, [categories, categorySearch]);

    return (
        <div className="w-full min-w-0 space-y-5 pb-8">

            <div className="relative overflow-hidden rounded-2xl border border-[#E8DDD0] bg-[#F8F5EF] p-4 sm:p-5">
                <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-[#DCC18F]/20 blur-3xl" />

                <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#51232D] text-[#DCC18F] shadow-sm">
                            <Layers3 size={22} />
                        </div>

                        <div>
                            <div className="mb-1 flex items-center gap-2">
                                <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#B89559]">
                                    Store Management
                                </span>
                                <Sparkles size={12} className="text-[#B89559]" />
                            </div>

                            <h1 className="text-lg font-bold tracking-tight text-[#51232D] sm:text-xl">
                                Category Management
                            </h1>

                            <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">
                                Organize your gift cards and manage product collections.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <button
                            type="button"
                            onClick={fetchData}
                            disabled={loading}
                            className={secondaryButton}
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
                            className={`${primaryButton} shadow-sm`}
                        >
                            <Plus size={15} />
                            Add Category
                        </button>
                    </div>
                </div>
            </div>

            {error && (
                <div className="flex items-start justify-between gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs text-red-600">
                    <span className="flex items-start gap-2">
                        <AlertCircle size={15} className="mt-0.5 shrink-0" />
                        {error}
                    </span>

                    <button
                        type="button"
                        onClick={() => setError("")}
                    >
                        <X size={15} />
                    </button>
                </div>
            )}

            {notice && (
                <div className="flex items-start justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs text-emerald-700">
                    <span className="flex items-start gap-2">
                        <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                        {notice}
                    </span>

                    <button
                        type="button"
                        onClick={() => setNotice("")}
                    >
                        <X size={15} />
                    </button>
                </div>
            )}

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                    {
                        label: "Total Categories",
                        value: categories.length,
                        icon: Layers3,
                        color: "bg-[#F8F5EF] text-[#51232D] border-[#E8DDD0]",
                    },
                    {
                        label: "Total Products",
                        value: products.length,
                        icon: ShoppingBag,
                        color: "bg-blue-50 text-blue-600 border-blue-100",
                    },
                    {
                        label: "Assigned Products",
                        value: totalAssigned,
                        icon: CheckCircle2,
                        color: "bg-emerald-50 text-emerald-600 border-emerald-100",
                    },
                    {
                        label: "Unassigned Products",
                        value: Math.max(0, products.length - totalAssigned),
                        icon: Package,
                        color: "bg-amber-50 text-amber-600 border-amber-100",
                    },
                ].map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.label}
                            className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-4"
                        >
                            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${item.color}`}>
                                <Icon size={18} />
                            </div>

                            <div className="min-w-0">
                                <p className="truncate text-[10px] font-medium text-slate-500">
                                    {item.label}
                                </p>

                                <p className="mt-1 text-xl font-bold text-slate-900">
                                    {item.value.toLocaleString("en-IN")}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-slate-100 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F8F5EF] text-[#51232D]">
                                <FolderOpen size={16} />
                            </div>

                            <h2 className="text-sm font-bold text-slate-900">
                                All Categories
                            </h2>
                        </div>

                        <p className="mt-1 text-[10px] text-slate-500">
                            Manage categories and their assigned products.
                        </p>
                    </div>

                    <div className="relative w-full sm:max-w-xs">
                        <Search
                            size={15}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            value={categorySearch}
                            onChange={(event) =>
                                setCategorySearch(event.target.value)
                            }
                            placeholder="Search categories..."
                            className={`${inputClass} pl-9`}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="flex min-h-48 items-center justify-center gap-2 text-xs text-slate-400">
                        <RefreshCw size={17} className="animate-spin" />
                        Loading categories and products...
                    </div>
                ) : filteredCategories.length === 0 ? (
                    <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
                        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F8F5EF] text-[#B89559]">
                            <FolderOpen size={25} />
                        </div>

                        <h3 className="text-sm font-bold text-slate-700">
                            No categories found
                        </h3>

                        <p className="mt-1 text-[11px] text-slate-400">
                            Create your first category to organize products.
                        </p>

                        <button
                            type="button"
                            onClick={openAddModal}
                            className={`${primaryButton} mt-4`}
                        >
                            <Plus size={14} />
                            Create Category
                        </button>
                    </div>
                ) : (
                    <div className="space-y-3 p-3 sm:p-4">
                        {filteredCategories.map((category) => {
                            const id = getCategoryId(category);
                            const assigned = categoryProducts(category);
                            const expanded = expandedCategory === id;

                            return (
                                <div
                                    key={id}
                                    className="overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-[#DCC18F] hover:shadow-sm"
                                >
                                    <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                                        <button
                                            type="button"
                                            onClick={() => toggleExpand(id)}
                                            className="flex min-w-0 flex-1 items-center gap-3 text-left"
                                        >
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F8F5EF] text-[#51232D]">
                                                <Layers3 size={19} />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <h3 className="truncate text-sm font-bold text-slate-800">
                                                    {category.name}
                                                </h3>

                                                <p className="mt-1 truncate text-[10px] text-slate-500">
                                                    {category.description || "No description"}
                                                </p>

                                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F8F5EF] px-2.5 py-1 text-[10px] font-semibold text-[#51232D]">
                                                        <Package size={11} />
                                                        {assigned.length} Products
                                                    </span>

                                                    <span className="text-[10px] text-slate-400">
                                                        {expanded ? "Hide products" : "View products"}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="shrink-0 text-slate-400">
                                                {expanded
                                                    ? <ChevronUp size={17} />
                                                    : <ChevronDown size={17} />
                                                }
                                            </div>
                                        </button>

                                        <div className="flex items-center gap-2 border-t border-slate-100 pt-3 sm:border-0 sm:pt-0">
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(category)}
                                                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50 px-3 text-[10px] font-semibold text-blue-600 transition hover:bg-blue-100 sm:flex-none"
                                            >
                                                <Pencil size={13} />
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => deleteCategory(category)}
                                                disabled={Boolean(deleting)}
                                                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-100 bg-red-50 px-3 text-[10px] font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                                            >
                                                {deleting === id ? (
                                                    <RefreshCw
                                                        size={13}
                                                        className="animate-spin"
                                                    />
                                                ) : (
                                                    <Trash2 size={13} />
                                                )}

                                                {deleting === id ? "Deleting..." : "Delete"}
                                            </button>
                                        </div>
                                    </div>

                                    {expanded && (
                                        <div className="border-t border-slate-100 bg-slate-50/70 p-3 sm:p-4">
                                            <div className="mb-3 flex items-center justify-between gap-2">
                                                <div>
                                                    <h4 className="text-xs font-bold text-slate-800">
                                                        Assigned Products
                                                    </h4>

                                                    <p className="mt-1 text-[10px] text-slate-500">
                                                        Products belonging to {category.name}.
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => openEditModal(category)}
                                                    className="text-[10px] font-semibold text-[#8B6634] hover:text-[#51232D]"
                                                >
                                                    Manage Products
                                                </button>
                                            </div>

                                            {assigned.length === 0 ? (
                                                <div className="rounded-lg border border-dashed border-slate-300 bg-white py-8 text-center">
                                                    <Package
                                                        size={23}
                                                        className="mx-auto text-slate-300"
                                                    />

                                                    <p className="mt-2 text-[11px] font-semibold text-slate-500">
                                                        No products assigned
                                                    </p>

                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(category)}
                                                        className="mt-2 text-[10px] font-semibold text-[#8B6634]"
                                                    >
                                                        + Assign Products
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
                                                    {assigned.map((product) => (
                                                        <div
                                                            key={getProductId(product)}
                                                            className="flex min-w-0 items-center gap-3 rounded-lg border border-slate-200 bg-white p-2.5"
                                                        >
                                                            <ProductImage
                                                                product={product}
                                                                size="h-10 w-10"
                                                            />

                                                            <div className="min-w-0">
                                                                <p className="truncate text-[11px] font-semibold text-slate-700">
                                                                    {getProductName(product)}
                                                                </p>

                                                                <p className="mt-1 text-[10px] text-slate-400">
                                                                    SKU: {getProductSku(product)}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {modalOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
                    onClick={closeModal}
                >
                    <div
                        className="flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-2xl sm:rounded-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-[#F8F5EF] px-4 py-3.5 sm:px-5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#51232D] text-[#DCC18F]">
                                    {editingCategory
                                        ? <Pencil size={16} />
                                        : <Plus size={18} />
                                    }
                                </div>

                                <div>
                                    <h3 className="text-sm font-bold text-[#51232D]">
                                        {editingCategory
                                            ? "Edit Category"
                                            : "Add New Category"
                                        }
                                    </h3>

                                    <p className="mt-0.5 text-[10px] text-slate-500">
                                        Create your category and organize products.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-slate-500 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form
                            onSubmit={saveCategory}
                            className="flex min-h-0 flex-1 flex-col"
                        >
                            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                                            Category Name *
                                        </label>

                                        <input
                                            value={categoryName}
                                            onChange={(event) =>
                                                setCategoryName(event.target.value)
                                            }
                                            placeholder="e.g. Fashion & Lifestyle"
                                            className={inputClass}
                                            required
                                            maxLength={100}
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                                            Description
                                        </label>

                                        <input
                                            value={description}
                                            onChange={(event) =>
                                                setDescription(event.target.value)
                                            }
                                            placeholder="Enter category description"
                                            className={inputClass}
                                            maxLength={300}
                                        />
                                    </div>
                                </div>

                                <div className="rounded-xl border border-[#E8DDD0] bg-[#F8F5EF] p-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#51232D] text-[#DCC18F]">
                                                <ShoppingBag size={16} />
                                            </div>

                                            <div>
                                                <p className="text-xs font-bold text-[#51232D]">
                                                    Select Products
                                                </p>

                                                <p className="mt-0.5 text-[10px] text-slate-500">
                                                    Choose products for this category.
                                                </p>
                                            </div>
                                        </div>

                                        <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-bold text-[#51232D]">
                                            {selectedProducts.length} Selected
                                        </span>
                                    </div>
                                </div>

                                <div className="relative">
                                    <Search
                                        size={15}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <input
                                        value={productSearch}
                                        onChange={(event) =>
                                            setProductSearch(event.target.value)
                                        }
                                        placeholder="Search product name or SKU..."
                                        className={`${inputClass} pl-9`}
                                    />
                                </div>

                                <div className="flex items-center justify-between gap-2">
                                    <p className="text-[10px] font-semibold text-slate-500">
                                        {filteredProducts.length} Products Available
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            const visibleIds = filteredProducts
                                                .map(getProductId)
                                                .filter(Boolean);

                                            const allSelected =
                                                visibleIds.length > 0 &&
                                                visibleIds.every((id) =>
                                                    selectedProducts.includes(id)
                                                );

                                            setSelectedProducts((previous) =>
                                                allSelected
                                                    ? previous.filter(
                                                        (id) => !visibleIds.includes(id)
                                                    )
                                                    : [
                                                        ...new Set([
                                                            ...previous,
                                                            ...visibleIds,
                                                        ]),
                                                    ]
                                            );
                                        }}
                                        className="text-[10px] font-semibold text-[#8B6634] hover:text-[#51232D]"
                                    >
                                        {filteredProducts.length > 0 &&
                                        filteredProducts.every((product) =>
                                            selectedProducts.includes(
                                                getProductId(product)
                                            )
                                        )
                                            ? "Deselect Visible"
                                            : "Select All Visible"
                                        }
                                    </button>
                                </div>

                                <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
                                    {filteredProducts.length === 0 ? (
                                        <div className="rounded-xl border border-dashed border-slate-300 py-10 text-center">
                                            <Package
                                                size={24}
                                                className="mx-auto text-slate-300"
                                            />

                                            <p className="mt-2 text-xs text-slate-500">
                                                No products found.
                                            </p>
                                        </div>
                                    ) : (
                                        filteredProducts.map((product) => {
                                            const id = getProductId(product);
                                            const checked =
                                                selectedProducts.includes(id);

                                            return (
                                                <label
                                                    key={id}
                                                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-2.5 transition ${
                                                        checked
                                                            ? "border-[#B89559] bg-[#F8F5EF]"
                                                            : "border-slate-200 bg-white hover:border-[#DCC18F]"
                                                    }`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={checked}
                                                        onChange={() =>
                                                            toggleProduct(id)
                                                        }
                                                        className="h-4 w-4 shrink-0 cursor-pointer accent-[#51232D]"
                                                    />

                                                    <ProductImage
                                                        product={product}
                                                        size="h-10 w-10"
                                                    />

                                                    <div className="min-w-0 flex-1">
                                                        <p className="truncate text-[11px] font-semibold text-slate-800">
                                                            {getProductName(product)}
                                                        </p>

                                                        <p className="mt-1 text-[10px] text-slate-400">
                                                            SKU: {getProductSku(product)}
                                                        </p>
                                                    </div>

                                                    {checked && (
                                                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#51232D] text-white">
                                                            <Check size={13} />
                                                        </div>
                                                    )}
                                                </label>
                                            );
                                        })
                                    )}
                                </div>

                                <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                                    <span className="text-[10px] font-medium text-slate-600">
                                        Selected products
                                    </span>

                                    <span className="text-xs font-bold text-[#51232D]">
                                        {selectedProducts.length}
                                    </span>
                                </div>

                                <div className="flex items-start gap-2 rounded-lg border border-[#E8DDD0] bg-[#F8F5EF] px-3 py-2.5">
                                    <ShieldCheck
                                        size={14}
                                        className="mt-0.5 shrink-0 text-[#8B6634]"
                                    />

                                    <p className="text-[10px] leading-5 text-slate-600">
                                        A product can be assigned to only one category.
                                        Assigning it here will remove it from its previous category.
                                    </p>
                                </div>

                                {error && (
                                    <div className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2.5 text-[11px] text-red-600">
                                        <AlertCircle
                                            size={14}
                                            className="mt-0.5 shrink-0"
                                        />
                                        {error}
                                    </div>
                                )}
                            </div>

                            <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-100 bg-white px-4 py-3.5 sm:flex-row sm:justify-end sm:px-5">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className={`${secondaryButton} w-full sm:w-auto`}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving || !categoryName.trim()}
                                    className={`${primaryButton} w-full sm:w-auto`}
                                >
                                    {saving ? (
                                        <RefreshCw
                                            size={14}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <Save size={14} />
                                    )}

                                    {saving
                                        ? "Saving..."
                                        : editingCategory
                                            ? "Update Category"
                                            : "Save Category"
                                    }
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
