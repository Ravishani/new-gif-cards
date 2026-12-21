"use client";

import React, {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    FolderOpen,
    FolderPlus,
    Package,
    CheckCircle2,
    AlertCircle,
    RotateCcw,
    Pencil,
    Trash2,
    Plus,
    X,
    Loader2,
    Search,
    Tags,
    ShoppingBag,
    ChevronDown,
    ChevronUp,
} from "lucide-react";

import Swal from "sweetalert2";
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
    if (Array.isArray(result?.data?.categories)) return result.data.categories;
    if (Array.isArray(result?.categories)) return result.categories;
    if (Array.isArray(result?.data?.data)) return result.data.data;

    return [];
}

function getProducts(result) {
    if (Array.isArray(result)) return result;
    if (Array.isArray(result?.data)) return result.data;
    if (Array.isArray(result?.data?.products)) return result.data.products;
    if (Array.isArray(result?.products)) return result.products;
    if (Array.isArray(result?.data?.data)) return result.data.data;

    return [];
}

function getCategoryId(category) {
    return category?._id || category?.id || "";
}

function getProductId(product) {
    return product?._id || product?.id || product?.productId || "";
}

function getCategoryProducts(category) {
    return Array.isArray(category?.productIds)
        ? category.productIds
        : Array.isArray(category?.products)
            ? category.products
            : [];
}

function getProductName(product) {
    if (typeof product === "string") return product;

    return (
        product?.name ||
        product?.product_name ||
        product?.productName ||
        product?.title ||
        "Unnamed Product"
    );
}

function getProductSku(product) {
    if (typeof product === "string") return "";

    return product?.sku || product?.product_sku || "";
}

function getAssignedCount(category) {
    return getCategoryProducts(category).length;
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

function CategoryStatusBadge({ active = true }) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                active
                    ? "border-emerald-100 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-slate-100 text-slate-500"
            }`}
        >
            <span
                className={`h-1.5 w-1.5 rounded-full ${
                    active ? "bg-emerald-500" : "bg-slate-400"
                }`}
            />
            {active ? "Active" : "Inactive"}
        </span>
    );
}

function CategoryModal({
    open,
    editing,
    products,
    saving,
    onClose,
    onSubmit,
}) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [productIds, setProductIds] = useState([]);
    const [productSearch, setProductSearch] = useState("");

    useEffect(() => {
        if (!open) return;

        setName(editing?.name || "");
        setDescription(editing?.description || "");

        setProductIds(
            getCategoryProducts(editing).map((product) =>
                typeof product === "string"
                    ? product
                    : getProductId(product)
            ).filter(Boolean)
        );

        setProductSearch("");
    }, [open, editing]);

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

    const filteredProducts = products.filter((product) => {
        const search = productSearch.toLowerCase();

        return (
            getProductName(product).toLowerCase().includes(search) ||
            String(getProductSku(product)).toLowerCase().includes(search)
        );
    });

    const toggleProduct = (id) => {
        setProductIds((previous) =>
            previous.includes(id)
                ? previous.filter((item) => item !== id)
                : [...previous, id]
        );
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        if (!name.trim()) {
            Swal.fire({
                icon: "warning",
                title: "Category name required",
                text: "Please enter a category name.",
                confirmButtonColor: "#51232D",
            });

            return;
        }

        onSubmit({
            name: name.trim(),
            description: description.trim(),
            productIds,
        });
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5"
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !saving
                ) {
                    onClose();
                }
            }}
        >
            <form
                onSubmit={handleSubmit}
                className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-[#F8F5EF] shadow-2xl"
            >
                <div className="flex shrink-0 items-center justify-between border-b border-[#DCC18F]/40 bg-white px-4 py-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8F5EF] text-[#51232D]">
                            {editing ? (
                                <Pencil size={18} />
                            ) : (
                                <FolderPlus size={19} />
                            )}
                        </div>

                        <div>
                            <h2 className="text-sm font-bold text-[#51232D] sm:text-base">
                                {editing ? "Edit Category" : "Create Category"}
                            </h2>

                            <p className="mt-0.5 text-[10px] text-slate-400">
                                Manage category information and products.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        disabled={saving}
                        onClick={onClose}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                        <X size={17} />
                    </button>
                </div>

                <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
                    <div>
                        <label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Category Name <span className="text-red-500">*</span>
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="Enter category name"
                            required
                            className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#B89559] focus:ring-2 focus:ring-[#B89559]/10"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Description
                        </label>

                        <textarea
                            rows={3}
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            placeholder="Enter category description..."
                            className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#B89559] focus:ring-2 focus:ring-[#B89559]/10"
                        />
                    </div>

                    <div>
                        <div className="mb-2 flex items-center justify-between gap-2">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                Assign Products
                            </label>

                            <span className="rounded-full bg-[#F8F5EF] px-2.5 py-1 text-[10px] font-bold text-[#51232D]">
                                {productIds.length} Selected
                            </span>
                        </div>

                        <div className="relative mb-2">
                            <Search
                                size={14}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="text"
                                value={productSearch}
                                onChange={(event) =>
                                    setProductSearch(event.target.value)
                                }
                                placeholder="Search products by name or SKU..."
                                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs outline-none focus:border-[#B89559]"
                            />
                        </div>

                        <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white">
                            {filteredProducts.length ? (
                                filteredProducts.map((product, index) => {
                                    const id = getProductId(product);

                                    if (!id) return null;

                                    const checked = productIds.includes(id);

                                    return (
                                        <label
                                            key={id || index}
                                            className={`flex cursor-pointer items-center gap-3 border-b border-slate-100 px-3 py-3 last:border-0 transition ${
                                                checked
                                                    ? "bg-[#F8F5EF]/70"
                                                    : "hover:bg-slate-50"
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                onChange={() => toggleProduct(id)}
                                                className="h-4 w-4 shrink-0 accent-[#51232D]"
                                            />

                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F8F5EF] text-[#B89559]">
                                                <Package size={15} />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-xs font-semibold text-slate-700">
                                                    {getProductName(product)}
                                                </p>

                                                <p className="mt-0.5 text-[10px] text-slate-400">
                                                    SKU: {getProductSku(product) || "—"}
                                                </p>
                                            </div>

                                            {checked && (
                                                <CheckCircle2
                                                    size={15}
                                                    className="shrink-0 text-emerald-600"
                                                />
                                            )}
                                        </label>
                                    );
                                })
                            ) : (
                                <div className="px-4 py-10 text-center">
                                    <Package
                                        size={25}
                                        className="mx-auto text-slate-300"
                                    />
                                    <p className="mt-2 text-xs text-slate-400">
                                        No products found.
                                    </p>
                                </div>
                            )}
                        </div>

                        <p className="mt-2 text-[10px] text-slate-400">
                            Select the products you want to associate with this category.
                        </p>
                    </div>
                </div>

                <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-200 bg-white px-4 py-3 sm:flex-row sm:justify-end sm:px-6">
                    <button
                        type="button"
                        disabled={saving}
                        onClick={onClose}
                        className="h-10 rounded-lg border border-slate-200 px-5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#51232D] px-5 text-xs font-bold text-white transition hover:bg-[#3e1922] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {saving ? (
                            <Loader2 size={14} className="animate-spin" />
                        ) : (
                            <CheckCircle2 size={14} />
                        )}

                        {saving
                            ? "Saving..."
                            : editing
                                ? "Update Category"
                                : "Create Category"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default function CategoriesPage() {
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);

    const [expandedCategory, setExpandedCategory] = useState(null);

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

    const fetchCategories = useCallback(async (showLoader = true) => {
        try {
            if (showLoader) {
                setLoading(true);
                setError("");
            }

            const headers = getAuthHeaders();

            const [categoryResponse, productResponse] = await Promise.all([
                fetch(`${API_URL}/categories`, {
                    method: "GET",
                    headers,
                    cache: "no-store",
                }),

                fetch(`${API_URL}/woohoo/products?page=1&limit=1000`, {
                    method: "GET",
                    headers,
                    cache: "no-store",
                }),
            ]);

            const categoryResult = await readResponse(categoryResponse);
            const productResult = await readResponse(productResponse);

            if (
                categoryResponse.status === 401 ||
                categoryResponse.status === 403
            ) {
                throw new Error(
                    "Your admin session is invalid or expired. Please login again."
                );
            }

            if (
                !categoryResponse.ok ||
                categoryResult.success === false ||
                categoryResult.status === false
            ) {
                throw new Error(
                    categoryResult.message || "Unable to fetch categories."
                );
            }

            if (
                !productResponse.ok ||
                productResult.success === false ||
                productResult.status === false
            ) {
                throw new Error(
                    productResult.message || "Unable to fetch products."
                );
            }

            setCategories(getRows(categoryResult));
            setProducts(getProducts(productResult));

            return true;
        } catch (err) {
            console.error("Fetch Categories Error:", err);

            if (showLoader) {
                setCategories([]);
                setProducts([]);
                setError(err.message || "Something went wrong.");
            }

            return false;
        } finally {
            if (showLoader) {
                setLoading(false);
            }
        }
    }, [getAuthHeaders]);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const closeModal = useCallback(() => {
        if (saving) return;

        setModalOpen(false);
        setEditingCategory(null);
    }, [saving]);

    const openCreateModal = () => {
        setEditingCategory(null);
        setModalOpen(true);
    };

    const openEditModal = (category) => {
        setEditingCategory(category);
        setModalOpen(true);
    };

    const saveCategory = async (payload) => {
        try {
            setSaving(true);

            const id = getCategoryId(editingCategory);
            const isEditing = Boolean(id);

            const response = await fetch(
                isEditing
                    ? `${API_URL}/categories/${encodeURIComponent(id)}`
                    : `${API_URL}/categories`,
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

            if (
                !response.ok ||
                result.success === false ||
                result.status === false
            ) {
                throw new Error(
                    result.message || "Unable to save category."
                );
            }

            setModalOpen(false);
            setEditingCategory(null);

            await fetchCategories(false);

            await Swal.fire({
                icon: "success",
                title: isEditing ? "Category Updated" : "Category Created",
                text:
                    result.message ||
                    (isEditing
                        ? "Category updated successfully."
                        : "Category created successfully."),
                confirmButtonColor: "#51232D",
            });
        } catch (err) {
            console.error("Save Category Error:", err);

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

    const deleteCategory = async (category) => {
        const id = getCategoryId(category);

        if (!id) return;

        const confirmation = await Swal.fire({
            icon: "warning",
            title: "Delete Category?",
            text: `Are you sure you want to delete "${category.name}"?`,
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
                `${API_URL}/categories/${encodeURIComponent(id)}`,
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

            if (
                !response.ok ||
                result.success === false ||
                result.status === false
            ) {
                throw new Error(
                    result.message || "Unable to delete category."
                );
            }

            setCategories((previous) =>
                previous.filter(
                    (item) => getCategoryId(item) !== id
                )
            );

            if (expandedCategory === id) {
                setExpandedCategory(null);
            }

            await Swal.fire({
                icon: "success",
                title: "Deleted!",
                text: result.message || "Category deleted successfully.",
                confirmButtonColor: "#51232D",
            });
        } catch (err) {
            console.error("Delete Category Error:", err);

            Swal.fire({
                icon: "error",
                title: "Delete Failed",
                text: err.message || "Unable to delete category.",
                confirmButtonColor: "#51232D",
            });
        }
    };

    const stats = useMemo(() => {
        return {
            total: categories.length,
            products: products.length,
            assigned: categories.reduce(
                (total, category) =>
                    total + getAssignedCount(category),
                0
            ),
            empty: categories.filter(
                (category) => getAssignedCount(category) === 0
            ).length,
        };
    }, [categories, products]);

    const tableData = useMemo(() => {
        return categories.map((category, index) => ({
            ...category,
            _tableId: getCategoryId(category) || index,
            tableName: category?.name || "Untitled Category",
            tableDescription: category?.description || "—",
            tableProducts: getAssignedCount(category),
            tableCreated: category?.createdAt || category?.created_at,
            tableStatus: category?.status !== false,
        }));
    }, [categories]);

    const columns = useMemo(() => [
        {
            id: "category",
            accessorKey: "tableName",
            header: "CATEGORY",
            size: 220,
            cell: ({ row }) => {
                const category = row.original;
                const id = getCategoryId(category);
                const expanded = expandedCategory === id;

                return (
                    <div className="flex min-w-[170px] items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F8F5EF] text-[#51232D]">
                            <FolderOpen size={17} />
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[#51232D]">
                                {category.tableName}
                            </p>

                            <button
                                type="button"
                                onClick={() =>
                                    setExpandedCategory(
                                        expanded ? null : id
                                    )
                                }
                                className="mt-1 inline-flex items-center gap-1 text-[9px] font-semibold text-[#B89559] hover:text-[#51232D]"
                            >
                                {expanded ? (
                                    <>
                                        Hide products
                                        <ChevronUp size={11} />
                                    </>
                                ) : (
                                    <>
                                        View products
                                        <ChevronDown size={11} />
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                );
            },
        },
        {
            id: "description",
            accessorKey: "tableDescription",
            header: "DESCRIPTION",
            size: 260,
            cell: ({ getValue }) => (
                <span className="line-clamp-2 min-w-[150px] text-[10px] leading-5 text-slate-500">
                    {getValue() || "—"}
                </span>
            ),
        },
        {
            id: "products",
            accessorKey: "tableProducts",
            header: "ASSIGNED PRODUCTS",
            size: 150,
            cell: ({ getValue }) => {
                const count = Number(getValue() || 0);

                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCC18F]/50 bg-[#F8F5EF] px-2.5 py-1 text-[10px] font-bold text-[#51232D]">
                        <Package size={12} />
                        {count} Products
                    </span>
                );
            },
        },
        {
            id: "created",
            accessorKey: "tableCreated",
            header: "CREATED DATE",
            size: 145,
            cell: ({ getValue }) => (
                <span className="whitespace-nowrap text-[10px] text-slate-500">
                    {formatDate(getValue())}
                </span>
            ),
        },
        {
            id: "status",
            accessorKey: "tableStatus",
            header: "STATUS",
            size: 110,
            cell: ({ getValue }) => (
                <CategoryStatusBadge active={getValue()} />
            ),
        },
        {
            id: "action",
            header: "ACTION",
            enableSorting: false,
            size: 100,
            cell: ({ row }) => {
                const category = row.original;

                return (
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={() => openEditModal(category)}
                            title="Edit category"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-[#F8F5EF] hover:text-[#51232D]"
                        >
                            <Pencil size={14} />
                        </button>

                        <button
                            type="button"
                            onClick={() => deleteCategory(category)}
                            title="Delete category"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                );
            },
        },
    ], [expandedCategory]);

    const exportColumns = useMemo(() => [
        { key: "tableName", label: "Category Name" },
        { key: "tableDescription", label: "Description" },
        { key: "tableProducts", label: "Assigned Products" },
        { key: "tableCreated", label: "Created Date" },
        { key: "tableStatus", label: "Status" },
    ], []);

    const statCards = [
        {
            label: "Total Categories",
            value: stats.total,
            icon: FolderOpen,
            color: "text-[#51232D]",
            background: "bg-[#F8F5EF]",
            border: "border-[#DCC18F]/50",
        },
        {
            label: "Total Products",
            value: stats.products,
            icon: Package,
            color: "text-blue-600",
            background: "bg-blue-50",
            border: "border-blue-100",
        },
        {
            label: "Assigned Products",
            value: stats.assigned,
            icon: CheckCircle2,
            color: "text-emerald-600",
            background: "bg-emerald-50",
            border: "border-emerald-100",
        },
        {
            label: "Empty Categories",
            value: stats.empty,
            icon: Tags,
            color: "text-amber-600",
            background: "bg-amber-50",
            border: "border-amber-100",
        },
    ];

    const expandedProducts = useMemo(() => {
        if (!expandedCategory) return [];

        const category = categories.find(
            (item) => getCategoryId(item) === expandedCategory
        );

        if (!category) return [];

        return getCategoryProducts(category).map((assigned) => {
            if (typeof assigned === "object") return assigned;

            return (
                products.find(
                    (product) => getProductId(product) === String(assigned)
                ) || {
                    _id: assigned,
                    name: "Product not found",
                }
            );
        });
    }, [expandedCategory, categories, products]);

    return (
        <div className="w-full min-w-0 space-y-4 sm:space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8F5EF] text-[#51232D]">
                        <FolderOpen size={19} />
                    </div>

                    <div className="min-w-0">
                        <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                            Category Management
                        </h1>

                        <p className="mt-0.5 text-[11px] leading-5 text-slate-500 sm:text-xs">
                            Create and manage product categories and their assigned products.
                        </p>
                    </div>
                </div>

                <div className="flex w-full gap-2 sm:w-auto">
                    <button
                        type="button"
                        onClick={() => fetchCategories()}
                        disabled={loading}
                        className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 transition hover:border-[#B89559] hover:bg-[#F8F5EF] hover:text-[#51232D] disabled:opacity-50 sm:flex-none"
                    >
                        <RotateCcw
                            size={14}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#51232D] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#3e1922] sm:flex-none"
                    >
                        <Plus size={15} />
                        Add Category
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

            <div className="w-full min-w-0">
                <DataTable
                    title="All Categories"
                    description="Manage categories, assign products and maintain your product catalog."
                    columns={columns}
                    data={tableData}
                    loading={loading}
                    searchPlaceholder="Search category name, description..."
                    emptyMessage="No categories found. Create your first category."
                    pageSizeOptions={[10, 25, 50, 100]}
                    defaultPageSize={10}
                    exportFileName="tranzift-categories"
                    exportColumns={exportColumns}
                    onRefresh={fetchCategories}
                />
            </div>

            {expandedCategory && (
                <div className="overflow-hidden rounded-xl border border-[#DCC18F]/50 bg-white shadow-sm">
                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-[#F8F5EF]/60 px-4 py-3">
                        <div className="flex items-center gap-2">
                            <ShoppingBag
                                size={15}
                                className="text-[#51232D]"
                            />

                            <h3 className="text-xs font-bold text-[#51232D]">
                                Assigned Products
                            </h3>

                            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-slate-500">
                                {expandedProducts.length}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() => setExpandedCategory(null)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white hover:text-red-500"
                        >
                            <X size={14} />
                        </button>
                    </div>

                    {expandedProducts.length ? (
                        <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2 lg:grid-cols-3">
                            {expandedProducts.map((product, index) => (
                                <div
                                    key={getProductId(product) || index}
                                    className="flex min-w-0 items-center gap-3 rounded-lg border border-slate-100 p-3"
                                >
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F8F5EF] text-[#B89559]">
                                        <Package size={16} />
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate text-xs font-semibold text-slate-700">
                                            {getProductName(product)}
                                        </p>

                                        <p className="mt-1 text-[10px] text-slate-400">
                                            SKU: {getProductSku(product) || "—"}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="px-4 py-8 text-center">
                            <Package
                                size={25}
                                className="mx-auto text-slate-300"
                            />

                            <p className="mt-2 text-xs font-medium text-slate-500">
                                No products assigned to this category.
                            </p>
                        </div>
                    )}
                </div>
            )}

            <CategoryModal
                open={modalOpen}
                editing={editingCategory}
                products={products}
                saving={saving}
                onClose={closeModal}
                onSubmit={saveCategory}
            />
        </div>
    );
}