
"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    Package,
    ShoppingBag,
    CheckCircle2,
    XCircle,
    RefreshCw,
    RotateCcw,
    Eye,
    Pencil,
    Copy,
    X,
    AlertCircle,
    Image as ImageIcon,
    Hash,
    Tag,
    CalendarDays,
    IndianRupee,
    Sparkles,
    ExternalLink,
    Save,
    Layers3,
    Search,
    Check,
    Upload,
    Trash2,
    ImagePlus,
    Square,
    CheckSquare,
    Plus,
} from "lucide-react";
import Swal from "sweetalert2";
import DataTable from "../DataTable";

const API_URL = (() => {
    const url = (
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
    ).replace(/\/+$/, "");

    return url.endsWith("/api") ? url : `${url}/api`;
})();

const API_ORIGIN = new URL(API_URL).origin;
const CATEGORY_ID = "330";
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const inputClass =
    "h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition focus:border-[#B89559] focus:ring-2 focus:ring-[#B89559]/10";

const textareaClass =
    "w-full min-w-0 resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs leading-5 text-slate-700 outline-none transition focus:border-[#B89559] focus:ring-2 focus:ring-[#B89559]/10";

const primaryButton =
    "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#51232D] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#3e1922] disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
    "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 transition hover:border-[#B89559] hover:bg-[#F8F5EF] hover:text-[#51232D] disabled:cursor-not-allowed disabled:opacity-50";

const showSuccess = (title, text = "") =>
    Swal.fire({
        icon: "success",
        title,
        text,
        confirmButtonColor: "#51232D",
        confirmButtonText: "Continue",
        customClass: {
            popup: "rounded-2xl",
            title: "text-base font-bold",
            htmlContainer: "text-xs",
            confirmButton: "rounded-lg px-5 py-2.5 text-xs",
        },
    });

const showError = (title, text = "") =>
    Swal.fire({
        icon: "error",
        title,
        text,
        confirmButtonColor: "#51232D",
        confirmButtonText: "Okay",
        customClass: {
            popup: "rounded-2xl",
            title: "text-base font-bold",
            htmlContainer: "text-xs",
            confirmButton: "rounded-lg px-5 py-2.5 text-xs",
        },
    });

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
    if (Array.isArray(result?.[key]?.data)) return result[key].data;

    return [];
}

function getProductName(product) {
    return (
        product?.name ||
        product?.productName ||
        product?.product_name ||
        product?.rawData?.name ||
        product?.raw_payload?.name ||
        "Unnamed Product"
    );
}

function getProductSku(product) {
    return (
        product?.sku ||
        product?.productSku ||
        product?.product_sku ||
        product?.rawData?.sku ||
        product?.raw_payload?.sku ||
        "—"
    );
}

function getBrand(product) {
    return (
        product?.brandName ||
        product?.brand_name ||
        product?.brand?.name ||
        product?.rawData?.brandName ||
        product?.raw_payload?.brandName ||
        ""
    );
}

function getProductType(product) {
    return String(
        product?.type ||
        product?.productType ||
        product?.product_type ||
        "online"
    ).toLowerCase();
}

function getHowToUse(product) {
    return product?.howToUse || product?.how_to_use || "";
}

function getValidity(product) {
    return product?.validity || "Upto 2 Years from the date of issue";
}

function getTermsAndConditions(product) {
    return (
        product?.termsAndConditions ||
        product?.terms_and_conditions ||
        ""
    );
}

function getProductId(product) {
    return (
        product?._id ||
        product?.woohooProductId ||
        product?.woohoo_product_id ||
        product?.productId ||
        product?.product_id ||
        product?.id ||
        ""
    );
}

function getCategoryId(category) {
    if (typeof category === "string") return category;

    return String(
        category?._id ||
        category?.id ||
        category?.categoryId ||
        ""
    );
}

function getCategoryName(category) {
    if (typeof category === "string") return category;

    return (
        category?.name ||
        category?.categoryName ||
        category?.category_name ||
        "Category"
    );
}

function getProductCategoryIds(product) {
    const values =
        product?.categoryIds ||
        product?.categories ||
        product?.category_ids ||
        [];

    if (Array.isArray(values)) {
        const ids = values.map(getCategoryId).filter(Boolean);

        if (ids.length) return ids;
    } else if (values) {
        const id = getCategoryId(values);

        if (id) return [id];
    }

    const single = product?.categoryId || product?.category_id;

    return single ? [String(single)] : [];
}

function getCurrency(product) {
    const currency = product?.currency;

    if (typeof currency === "object" && currency !== null) {
        return currency.symbol || currency.code || "";
    }

    return (
        product?.currencySymbol ||
        product?.currency_symbol ||
        currency ||
        product?.rawData?.currency?.symbol ||
        product?.raw_payload?.currency?.symbol ||
        ""
    );
}

function getCurrencyCode(product) {
    const currency = product?.currency;

    return (
        product?.currencyCode ||
        product?.currency_code ||
        (typeof currency === "object" ? currency.code : "") ||
        product?.rawData?.currency?.code ||
        product?.raw_payload?.currency?.code ||
        ""
    );
}

function getMinPrice(product) {
    return (
        product?.minPrice ??
        product?.min_price ??
        product?.price?.minPrice ??
        product?.rawData?.minPrice ??
        product?.raw_payload?.minPrice ??
        null
    );
}

function getMaxPrice(product) {
    return (
        product?.maxPrice ??
        product?.max_price ??
        product?.price?.maxPrice ??
        product?.rawData?.maxPrice ??
        product?.raw_payload?.maxPrice ??
        null
    );
}

function getProductStatus(product) {
    const value = String(
        product?.status ||
        product?.productStatus ||
        product?.product_status ||
        "new"
    ).toLowerCase();

    if (["active", "enabled", "1", "true"].includes(value)) {
        return "active";
    }

    if (["inactive", "disabled", "0", "false"].includes(value)) {
        return "inactive";
    }

    return "new";
}

function getLastSync(product) {
    return (
        product?.lastSyncedAt ||
        product?.updatedAt ||
        product?.providerUpdatedAt ||
        product?.provider_updated_at ||
        product?.createdAt ||
        null
    );
}

function normalizeImageUrl(image) {
    if (!image || typeof image !== "string") return "";

    const value = image.trim();

    if (!value) return "";

    if (
        value.startsWith("data:image/") ||
        value.startsWith("blob:") ||
        value.startsWith("https://") ||
        value.startsWith("http://")
    ) {
        return value;
    }

    if (value.startsWith("//")) {
        return `https:${value}`;
    }

    return `${API_ORIGIN}/${value.replace(/^\/+/, "")}`;
}

function getProductImage(product) {
    const savedImage =
        product?.brand_logo ||
        product?.brandLogo ||
        product?.uploadedImage ||
        product?.uploaded_image ||
        "";

    if (savedImage) return normalizeImageUrl(savedImage);

    const directImages = [
        product?.image,
        product?.productImage,
        product?.product_image,
        product?.rawData?.image,
        product?.rawData?.brandLogo,
        product?.raw_payload?.image,
        product?.raw_payload?.brandLogo,
    ];

    for (const image of directImages) {
        if (typeof image === "string" && image.trim()) {
            return normalizeImageUrl(image);
        }
    }

    const images =
        product?.images ||
        product?.imageGallery ||
        product?.image_gallery ||
        product?.rawData?.images ||
        product?.raw_payload?.images;

    if (typeof images === "string" && images.trim()) {
        return normalizeImageUrl(images);
    }

    if (Array.isArray(images)) {
        for (const item of images) {
            const image =
                typeof item === "string"
                    ? item
                    : item?.url ||
                    item?.src ||
                    item?.image ||
                    item?.large ||
                    item?.medium;

            if (image) return normalizeImageUrl(image);
        }
    }

    if (images && typeof images === "object") {
        for (const item of Object.values(images)) {
            const image =
                typeof item === "string"
                    ? item
                    : item?.url ||
                    item?.src ||
                    item?.image ||
                    item?.large ||
                    item?.medium;

            if (image) return normalizeImageUrl(image);
        }
    }

    return "";
}

function getDescription(product) {
    return (
        product?.description ||
        product?.offerShortDesc ||
        product?.offer_short_desc ||
        product?.rawData?.description ||
        product?.raw_payload?.description ||
        product?.couponcode_desc ||
        ""
    );
}

function getDenominations(product) {
    const value =
        product?.denominations ||
        product?.denomination ||
        product?.price?.denominations ||
        product?.rawData?.denominations ||
        product?.raw_payload?.denominations ||
        [];

    if (Array.isArray(value)) return value;

    if (typeof value === "number" || typeof value === "string") {
        return [value];
    }

    return [];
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
    if (value === null || value === undefined || value === "") {
        return "—";
    }

    const number = Number(value);

    if (!Number.isFinite(number)) return "—";

    return number.toLocaleString("en-IN", {
        maximumFractionDigits: 2,
    });
}

function ProductImage({ product, size = "h-11 w-11" }) {
    const [failed, setFailed] = useState(false);
    const image = getProductImage(product);

    useEffect(() => {
        setFailed(false);
    }, [image]);

    return (
        <div className={`flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50`}>
            {image && !failed ? (
                <img
                    src={image}
                    alt={getProductName(product)}
                    className="h-full w-full object-contain p-1"
                    loading="lazy"
                    onError={() => setFailed(true)}
                />
            ) : (
                <ImageIcon size={19} className="text-slate-400" />
            )}
        </div>
    );
}

function StatusBadge({ status }) {
    const styles = {
        new: "border-blue-100 bg-blue-50 text-blue-700",
        active: "border-emerald-100 bg-emerald-50 text-emerald-700",
        inactive: "border-slate-200 bg-slate-100 text-slate-600",
    };

    const labels = {
        new: "New",
        active: "Active",
        inactive: "Inactive",
    };

    const dots = {
        new: "bg-blue-500",
        active: "bg-emerald-500",
        inactive: "bg-slate-400",
    };

    const selected = styles[status] ? status : "new";

    return (
        <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold ${styles[selected]}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${dots[selected]}`} />
            {labels[selected]}
        </span>
    );
}

function DetailItem({ label, value, icon: Icon }) {
    return (
        <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="mb-1.5 flex items-center gap-1.5">
                <Icon size={12} className="shrink-0 text-slate-500" />
                <p className="truncate text-[9px] font-semibold uppercase tracking-wide text-slate-500">
                    {label}
                </p>
            </div>
            <p className="break-words text-xs font-semibold text-slate-700">
                {value || "—"}
            </p>
        </div>
    );
}

export default function ProductsPage() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [categoriesLoading, setCategoriesLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [bulkActivating, setBulkActivating] = useState(false);

    const [selectedProduct, setSelectedProduct] = useState(null);
    const [editingProduct, setEditingProduct] = useState(null);
    const [isAddingProduct, setIsAddingProduct] = useState(false);

    const [selectedProductIds, setSelectedProductIds] = useState([]);

    const [editName, setEditName] = useState("");
    const [editSku, setEditSku] = useState("");
    const [editBrand, setEditBrand] = useState("");
    const [editType, setEditType] = useState("online");
    const [editDescription, setEditDescription] = useState("");
    const [editHowToUse, setEditHowToUse] = useState("");
    const [editValidity, setEditValidity] = useState(
        "Upto 2 Years from the date of issue"
    );
    const [editTermsAndConditions, setEditTermsAndConditions] = useState("");

    const [editStatus, setEditStatus] = useState("new");
    const [editImageFile, setEditImageFile] = useState(null);
    const [editImagePreview, setEditImagePreview] = useState("");
    const [removeImage, setRemoveImage] = useState(false);

    const [editCategoryIds, setEditCategoryIds] = useState([]);
    const [categorySearch, setCategorySearch] = useState("");

    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [environment, setEnvironment] = useState("sandbox");

    const fileInputRef = useRef(null);
    const previewUrlRef = useRef("");
    const selectAllRef = useRef(null);

    const getAuthHeaders = useCallback((json = false) => {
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

    const clearPreviewUrl = () => {
        if (previewUrlRef.current) {
            URL.revokeObjectURL(previewUrlRef.current);
            previewUrlRef.current = "";
        }
    };

    const selectableProductIds = useMemo(
        () =>
            products
                .map((product) => String(getProductId(product)))
                .filter((id) => id && id !== "undefined" && id !== "null"),
        [products]
    );

    const selectedCount = selectedProductIds.length;

    const allProductsSelected =
        selectableProductIds.length > 0 &&
        selectableProductIds.every((id) => selectedProductIds.includes(id));

    const someProductsSelected =
        selectedCount > 0 && !allProductsSelected;

    useEffect(() => {
        if (selectAllRef.current) {
            selectAllRef.current.indeterminate = someProductsSelected;
        }
    }, [someProductsSelected]);

    const toggleProductSelection = useCallback((id) => {
        const productId = String(id);

        setSelectedProductIds((previous) =>
            previous.includes(productId)
                ? previous.filter((item) => item !== productId)
                : [...previous, productId]
        );
    }, []);

    const toggleSelectAllProducts = useCallback(() => {
        setSelectedProductIds((previous) => {
            const allSelected =
                selectableProductIds.length > 0 &&
                selectableProductIds.every((id) => previous.includes(id));

            return allSelected ? [] : selectableProductIds;
        });
    }, [selectableProductIds]);

    const clearSelection = useCallback(() => {
        setSelectedProductIds([]);
    }, []);

    const fetchCategories = useCallback(async () => {
        try {
            setCategoriesLoading(true);

            const response = await fetch(`${API_URL}/categories`, {
                method: "GET",
                headers: getAuthHeaders(),
                cache: "no-store",
            });

            const result = await readResponse(response);

            if (!response.ok || result.success === false) {
                throw new Error(result.message || "Unable to fetch categories.");
            }

            setCategories(getRows(result, "categories"));
        } catch (err) {
            setCategories([]);
            setError(err.message || "Unable to fetch categories.");
        } finally {
            setCategoriesLoading(false);
        }
    }, [getAuthHeaders]);

    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const params = new URLSearchParams({
                page: "1",
                limit: "100",
            });

            const response = await fetch(
                `${API_URL}/woohoo/products?${params.toString()}`,
                {
                    method: "GET",
                    headers: getAuthHeaders(),
                    cache: "no-store",
                }
            );

            const result = await readResponse(response);

            if (response.status === 401 || response.status === 403) {
                throw new Error("Your admin session is invalid or expired. Please login again.");
            }

            if (!response.ok || result.success === false) {
                throw new Error(result.message || "Unable to fetch products.");
            }

            const fetchedProducts = getRows(result, "products");

            setProducts(fetchedProducts);

            const validIds = new Set(
                fetchedProducts
                    .map((product) => String(getProductId(product)))
                    .filter((id) => id && id !== "undefined" && id !== "null")
            );

            setSelectedProductIds((previous) =>
                previous.filter((id) => validIds.has(id))
            );
        } catch (err) {
            setProducts([]);
            setSelectedProductIds([]);
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }, [getAuthHeaders]);

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, [fetchProducts, fetchCategories]);

    useEffect(() => {
        return () => clearPreviewUrl();
    }, []);

    const categoryMap = useMemo(() => {
        const map = {};

        categories.forEach((category) => {
            map[String(getCategoryId(category))] = getCategoryName(category);
        });

        return map;
    }, [categories]);

    const getAssignedCategoryText = useCallback((product) => {
        const ids = getProductCategoryIds(product);

        if (!ids.length) return "No category assigned";

        return ids
            .map((id) => categoryMap[String(id)] || "Unknown Category")
            .join(", ");
    }, [categoryMap]);

    const openAddModal = () => {
        clearPreviewUrl();

        setIsAddingProduct(true);
        setEditingProduct(null);

        setEditName("");
        setEditSku("");
        setEditBrand("");
        setEditType("online");
        setEditDescription("");
        setEditHowToUse("");
        setEditValidity("Upto 2 Years from the date of issue");
        setEditTermsAndConditions("");

        setEditStatus("new");
        setEditImageFile(null);
        setEditImagePreview("");
        setRemoveImage(false);
        setEditCategoryIds([]);
        setCategorySearch("");
        setError("");
        setNotice("");

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const openEditModal = (product) => {
        clearPreviewUrl();

        setIsAddingProduct(false);
        setEditingProduct(product);

        setEditName(
            getProductName(product) === "Unnamed Product"
                ? ""
                : getProductName(product)
        );
        setEditSku(
            getProductSku(product) === "—"
                ? ""
                : getProductSku(product)
        );
        setEditBrand(getBrand(product));
        setEditType(getProductType(product));
        setEditDescription(getDescription(product));
        setEditHowToUse(getHowToUse(product));
        setEditValidity(getValidity(product));
        setEditTermsAndConditions(getTermsAndConditions(product));

        setEditStatus(getProductStatus(product));
        setEditImageFile(null);
        setEditImagePreview(getProductImage(product));
        setRemoveImage(false);
        setEditCategoryIds(getProductCategoryIds(product));
        setCategorySearch("");
        setError("");
        setNotice("");

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const closeEditModal = () => {
        if (saving) return;

        clearPreviewUrl();

        setIsAddingProduct(false);
        setEditingProduct(null);

        setEditName("");
        setEditSku("");
        setEditBrand("");
        setEditType("online");
        setEditDescription("");
        setEditHowToUse("");
        setEditValidity("Upto 2 Years from the date of issue");
        setEditTermsAndConditions("");

        setEditStatus("new");
        setEditImageFile(null);
        setEditImagePreview("");
        setRemoveImage(false);
        setEditCategoryIds([]);
        setCategorySearch("");

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleImageChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showError("Invalid Image", "Please select a valid image file.");
            event.target.value = "";
            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            showError("Image Too Large", "Please select an image smaller than 5 MB.");
            event.target.value = "";
            return;
        }

        clearPreviewUrl();

        const preview = URL.createObjectURL(file);

        previewUrlRef.current = preview;

        setEditImageFile(file);
        setEditImagePreview(preview);
        setRemoveImage(false);
    };

    const handleRemoveImage = async () => {
        const confirmation = await Swal.fire({
            title: "Remove Product Image?",
            text: "The current product image will be removed when you save changes.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Remove",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#51232D",
            cancelButtonColor: "#64748b",
            customClass: {
                popup: "rounded-2xl",
                title: "text-base font-bold",
                htmlContainer: "text-xs",
            },
        });

        if (!confirmation.isConfirmed) return;

        clearPreviewUrl();

        setEditImageFile(null);
        setEditImagePreview("");
        setRemoveImage(true);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const toggleCategory = (categoryId) => {
        const id = String(categoryId);

        setEditCategoryIds((previous) =>
            previous.includes(id)
                ? previous.filter((item) => item !== id)
                : [...previous, id]
        );
    };

    const filteredCategories = useMemo(() => {
        const search = categorySearch.trim().toLowerCase();

        if (!search) return categories;

        return categories.filter((category) =>
            getCategoryName(category).toLowerCase().includes(search)
        );
    }, [categories, categorySearch]);

    const updateProduct = async (event) => {
        event.preventDefault();

        if (!editName.trim()) {
            await showError("Product Name Required", "Please enter product name.");
            return;
        }

        if (!editSku.trim()) {
            await showError("SKU Required", "Please enter product SKU.");
            return;
        }

        if (!editDescription.trim()) {
            await showError("Description Required", "Please enter product description.");
            return;
        }

        if (!editHowToUse.trim()) {
            await showError("How to Use Required", "Please enter how to use instructions.");
            return;
        }

        if (!editValidity.trim()) {
            await showError("Validity Required", "Please enter product validity.");
            return;
        }

        if (!editTermsAndConditions.trim()) {
            await showError("Terms & Conditions Required", "Please enter terms and conditions.");
            return;
        }

        const isCreate = isAddingProduct;

        const confirmation = await Swal.fire({
            title: isCreate ? "Add New Product?" : "Save Product Changes?",
            text: isCreate
                ? "The new product will be added to your product catalogue."
                : "Your product details, status, image and categories will be updated.",
            icon: "question",
            showCancelButton: true,
            confirmButtonText: isCreate ? "Yes, Add Product" : "Yes, Save Changes",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#51232D",
            cancelButtonColor: "#64748b",
            customClass: {
                popup: "rounded-2xl",
                title: "text-base font-bold",
                htmlContainer: "text-xs",
            },
        });

        if (!confirmation.isConfirmed) return;

        try {
            setSaving(true);
            setError("");
            setNotice("");

            const formData = new FormData();

            formData.append("name", editName.trim());
            formData.append("sku", editSku.trim());
            formData.append("brandName", editBrand.trim());
            formData.append("type", editType);
            formData.append("description", editDescription.trim());
            formData.append("howToUse", editHowToUse.trim());
            formData.append("validity", editValidity.trim());
            formData.append("termsAndConditions", editTermsAndConditions.trim());
            formData.append("status", editStatus);
            formData.append("categoryIds", JSON.stringify(editCategoryIds));

            if (editImageFile) {
                formData.append("image", editImageFile);
            }

            if (!isCreate && removeImage) {
                formData.append("removeImage", "true");
            }

            const id = !isCreate ? getProductId(editingProduct) : null;

            if (!isCreate && !id) {
                throw new Error("Product ID not found.");
            }

            const response = await fetch(
                isCreate
                    ? `${API_URL}/woohoo/products`
                    : `${API_URL}/woohoo/products/${encodeURIComponent(id)}`,
                {
                    method: isCreate ? "POST" : "PUT",
                    headers: getAuthHeaders(false),
                    body: formData,
                }
            );

            const result = await readResponse(response);

            if (response.status === 401 || response.status === 403) {
                throw new Error("Your admin session is invalid or expired. Please login again.");
            }

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.message ||
                    (isCreate
                        ? "Unable to add product."
                        : "Unable to update product.")
                );
            }

            clearPreviewUrl();

            setIsAddingProduct(false);
            setEditingProduct(null);
            setEditImageFile(null);
            setEditImagePreview("");
            setRemoveImage(false);

            await fetchProducts();

            await showSuccess(
                isCreate ? "Product Added" : "Product Updated",
                result.message ||
                (isCreate
                    ? "Product added successfully."
                    : "Product details updated successfully.")
            );
        } catch (err) {
            setError(
                err.message ||
                (isCreate ? "Unable to add product." : "Unable to update product.")
            );

            await showError(
                isCreate ? "Add Product Failed" : "Update Failed",
                err.message
            );
        } finally {
            setSaving(false);
        }
    };

    const activateSelectedProducts = async () => {
        if (bulkActivating) return;

        const selectedProducts = products.filter((product) =>
            selectedProductIds.includes(String(getProductId(product)))
        );

        if (!selectedProducts.length) {
            await showError("No Products Selected", "Please select at least one product.");
            return;
        }

        const productsToActivate = selectedProducts.filter(
            (product) => getProductStatus(product) !== "active"
        );

        if (!productsToActivate.length) {
            await Swal.fire({
                icon: "info",
                title: "Already Active",
                text: "All selected products are already active.",
                confirmButtonColor: "#51232D",
                customClass: {
                    popup: "rounded-2xl",
                    title: "text-base font-bold",
                    htmlContainer: "text-xs",
                },
            });

            clearSelection();
            return;
        }

        const confirmation = await Swal.fire({
            title: "Activate Selected Products?",
            text: `${productsToActivate.length} product(s) will be changed to Active status.`,
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Yes, Activate",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#51232D",
            cancelButtonColor: "#64748b",
            customClass: {
                popup: "rounded-2xl",
                title: "text-base font-bold",
                htmlContainer: "text-xs",
                confirmButton: "rounded-lg px-4 py-2.5 text-xs",
                cancelButton: "rounded-lg px-4 py-2.5 text-xs",
            },
        });

        if (!confirmation.isConfirmed) return;

        try {
            setBulkActivating(true);
            setError("");
            setNotice("");

            const results = await Promise.allSettled(
                productsToActivate.map(async (product) => {
                    const id = getProductId(product);

                    if (!id) {
                        throw new Error(`${getProductName(product)}: Product ID not found.`);
                    }

                    const formData = new FormData();

                    formData.append("status", "active");
                    formData.append(
                        "categoryIds",
                        JSON.stringify(getProductCategoryIds(product))
                    );

                    const response = await fetch(
                        `${API_URL}/woohoo/products/${encodeURIComponent(id)}`,
                        {
                            method: "PUT",
                            headers: getAuthHeaders(false),
                            body: formData,
                        }
                    );

                    const result = await readResponse(response);

                    if (response.status === 401 || response.status === 403) {
                        throw new Error("Your admin session is invalid or expired. Please login again.");
                    }

                    if (!response.ok || result.success === false) {
                        throw new Error(
                            result.message || `Unable to activate ${getProductName(product)}.`
                        );
                    }

                    return {
                        id: String(id),
                        product,
                    };
                })
            );

            const successfulItems = results
                .filter((result) => result.status === "fulfilled")
                .map((result) => result.value);

            const failedItems = results
                .map((result, index) => ({
                    result,
                    product: productsToActivate[index],
                }))
                .filter((item) => item.result.status === "rejected");

            const successfulIds = successfulItems.map((item) => item.id);

            if (successfulIds.length > 0) {
                setProducts((previous) =>
                    previous.map((product) =>
                        successfulIds.includes(String(getProductId(product)))
                            ? { ...product, status: "active" }
                            : product
                    )
                );

                setSelectedProduct((previous) =>
                    previous &&
                        successfulIds.includes(String(getProductId(previous)))
                        ? { ...previous, status: "active" }
                        : previous
                );
            }

            clearSelection();

            if (failedItems.length === 0) {
                setNotice(`${successfulIds.length} product(s) successfully activated.`);

                await showSuccess(
                    "Products Activated",
                    `${successfulIds.length} product(s) are now active.`
                );
            } else {
                const failedNames = failedItems
                    .slice(0, 4)
                    .map((item) => getProductName(item.product))
                    .join(", ");

                await Swal.fire({
                    icon: "warning",
                    title: "Partially Completed",
                    text: `${successfulIds.length} product(s) activated. ${failedItems.length} product(s) failed.${failedNames ? ` Failed: ${failedNames}` : ""}`,
                    confirmButtonColor: "#51232D",
                    customClass: {
                        popup: "rounded-2xl",
                        title: "text-base font-bold",
                        htmlContainer: "text-xs",
                    },
                });
            }

            await fetchProducts();
        } catch (err) {
            setError(err.message || "Unable to activate selected products.");

            await showError(
                "Activation Failed",
                err.message || "Unable to activate selected products."
            );
        } finally {
            setBulkActivating(false);
        }
    };

    const syncProducts = async () => {
        const confirmation = await Swal.fire({
            title: "Synchronize Woohoo Products?",
            text: `Products will be synchronized from the ${environment} environment.`,
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Yes, Sync Products",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#51232D",
            cancelButtonColor: "#64748b",
            customClass: {
                popup: "rounded-2xl",
                title: "text-base font-bold",
                htmlContainer: "text-xs",
                confirmButton: "rounded-lg px-4 py-2.5 text-xs",
                cancelButton: "rounded-lg px-4 py-2.5 text-xs",
            },
        });

        if (!confirmation.isConfirmed) return;

        try {
            setSyncing(true);
            setError("");
            setNotice("");

            const response = await fetch(`${API_URL}/woohoo/products/sync`, {
                method: "POST",
                headers: getAuthHeaders(true),
                body: JSON.stringify({
                    environment,
                    categoryId: CATEGORY_ID,
                }),
            });

            const result = await readResponse(response);

            if (response.status === 401 || response.status === 403) {
                throw new Error("Your admin session is invalid or expired. Please login again.");
            }

            if (!response.ok || result.success === false) {
                throw new Error(result.message || "Product synchronization failed.");
            }

            await fetchProducts();

            await showSuccess(
                "Synchronization Complete",
                result.message || "Woohoo products synchronized successfully."
            );
        } catch (err) {
            setError(err.message || "Product synchronization failed.");
            await showError("Synchronization Failed", err.message);
        } finally {
            setSyncing(false);
        }
    };

    const copyText = async (value) => {
        if (!value || value === "—") return;

        try {
            await navigator.clipboard.writeText(String(value));
            await showSuccess("Copied Successfully", "Value copied to clipboard.");
        } catch {
            await showError("Copy Failed", "Unable to copy this value.");
        }
    };

    const stats = useMemo(() => ({
        total: products.length,
        new: products.filter(
            (product) => getProductStatus(product) === "new"
        ).length,
        active: products.filter(
            (product) => getProductStatus(product) === "active"
        ).length,
        inactive: products.filter(
            (product) => getProductStatus(product) === "inactive"
        ).length,
    }), [products]);

    const tableData = useMemo(() => {
        return products.map((product, index) => ({
            ...product,
            _tableId: getProductId(product) || index,
            tableName: getProductName(product),
            tableSku: getProductSku(product),
            tableBrand: getBrand(product),
            tableCategory: getAssignedCategoryText(product),
            tableCurrency: getCurrency(product),
            tableCurrencyCode: getCurrencyCode(product),
            tableMinPrice: getMinPrice(product),
            tableMaxPrice: getMaxPrice(product),
            tableStatus: getProductStatus(product),
            tableLastSync: getLastSync(product),
            originalProduct: product,
        }));
    }, [products, getAssignedCategoryText]);

    const columns = useMemo(() => [
        {
            id: "select",
            header: "SELECT",
            enableSorting: false,
            size: 65,
            cell: ({ row }) => {
                const product = row.original.originalProduct;
                const id = String(getProductId(product));
                const checked = selectedProductIds.includes(id);

                return (
                    <div className="flex min-w-[40px] items-center justify-center">
                        <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleProductSelection(id)}
                            disabled={bulkActivating || !id || id === "undefined"}
                            aria-label={`Select ${getProductName(product)}`}
                            className="h-[17px] w-[17px] cursor-pointer rounded border-slate-300 accent-[#51232D] transition disabled:cursor-not-allowed"
                        />
                    </div>
                );
            },
        },
        {
            id: "product",
            accessorKey: "tableName",
            header: "PRODUCT",
            size: 260,
            cell: ({ row }) => {
                const product = row.original.originalProduct;

                return (
                    <div className="flex min-w-[210px] items-center gap-3">
                        <ProductImage product={product} />
                        <div className="min-w-0">
                            <p className="max-w-[190px] truncate text-xs font-semibold text-slate-800">
                                {getProductName(product)}
                            </p>
                            <p className="mt-1 truncate text-[10px] text-slate-400">
                                {getBrand(product) || "Woohoo Product"}
                            </p>
                        </div>
                    </div>
                );
            },
        },
        {
            id: "sku",
            accessorKey: "tableSku",
            header: "SKU",
            size: 130,
            cell: ({ getValue }) => (
                <span className="whitespace-nowrap rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600">
                    {getValue() || "—"}
                </span>
            ),
        },
        {
            id: "categories",
            accessorKey: "tableCategory",
            header: "CATEGORIES",
            size: 220,
            cell: ({ getValue }) => (
                <span className="line-clamp-2 min-w-[150px] text-[10px] font-medium leading-5 text-slate-600">
                    {getValue() || "No category assigned"}
                </span>
            ),
        },
        {
            id: "currency",
            accessorKey: "tableCurrencyCode",
            header: "CURRENCY",
            size: 110,
            cell: ({ row }) => (
                <div className="min-w-[75px]">
                    <p className="text-xs font-semibold text-slate-700">
                        {row.original.tableCurrency || "—"}
                    </p>
                    <p className="mt-0.5 text-[9px] text-slate-400">
                        {row.original.tableCurrencyCode || "Currency"}
                    </p>
                </div>
            ),
        },
        {
            id: "minPrice",
            accessorKey: "tableMinPrice",
            header: "MIN PRICE",
            size: 110,
            cell: ({ row }) => (
                <span className="whitespace-nowrap text-xs font-semibold text-slate-700">
                    {row.original.tableCurrency} {formatPrice(row.original.tableMinPrice)}
                </span>
            ),
        },
        {
            id: "maxPrice",
            accessorKey: "tableMaxPrice",
            header: "MAX PRICE",
            size: 110,
            cell: ({ row }) => (
                <span className="whitespace-nowrap text-xs font-semibold text-slate-700">
                    {row.original.tableCurrency} {formatPrice(row.original.tableMaxPrice)}
                </span>
            ),
        },
        {
            id: "status",
            accessorKey: "tableStatus",
            header: "STATUS",
            size: 110,
            cell: ({ getValue }) => <StatusBadge status={getValue()} />,
        },
        {
            id: "lastSync",
            accessorKey: "tableLastSync",
            header: "LAST SYNC",
            size: 160,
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
            size: 105,
            cell: ({ row }) => {
                const product = row.original.originalProduct;

                return (
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            title="View product"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-[#F8F5EF] hover:text-[#51232D]"
                        >
                            <Eye size={15} />
                        </button>
                        <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            title="Edit product"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#51232D] transition hover:bg-[#F8F5EF]"
                        >
                            <Pencil size={15} />
                        </button>
                    </div>
                );
            },
        },
    ], [
        selectedProductIds,
        toggleProductSelection,
        bulkActivating,
    ]);

    const exportColumns = useMemo(() => [
        { key: "tableName", label: "Product Name" },
        { key: "tableSku", label: "SKU" },
        { key: "tableBrand", label: "Brand" },
        { key: "tableCategory", label: "Categories" },
        { key: "tableCurrency", label: "Currency" },
        { key: "tableCurrencyCode", label: "Currency Code" },
        { key: "tableMinPrice", label: "Minimum Price" },
        { key: "tableMaxPrice", label: "Maximum Price" },
        { key: "tableStatus", label: "Status" },
        { key: "tableLastSync", label: "Last Synced" },
    ], []);

    const filterOptions = useMemo(() => [
        { label: "All Status", value: "all" },
        { label: "New", value: "new" },
        { label: "Active", value: "active" },
        { label: "Inactive", value: "inactive" },
    ], []);

    const statCards = [
        {
            label: "Total Products",
            value: stats.total,
            icon: ShoppingBag,
            color: "text-slate-700",
            background: "bg-slate-100",
            border: "border-slate-200",
        },
        {
            label: "New Products",
            value: stats.new,
            icon: Sparkles,
            color: "text-blue-600",
            background: "bg-blue-50",
            border: "border-blue-100",
        },
        {
            label: "Active Products",
            value: stats.active,
            icon: CheckCircle2,
            color: "text-emerald-600",
            background: "bg-emerald-50",
            border: "border-emerald-100",
        },
        {
            label: "Inactive Products",
            value: stats.inactive,
            icon: XCircle,
            color: "text-amber-600",
            background: "bg-amber-50",
            border: "border-amber-100",
        },
    ];

    const toolbarActions = (
        <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(130px,1fr)_auto] lg:w-auto lg:grid-cols-[145px_auto] lg:items-center">
            <select
                value={environment}
                onChange={(event) => setEnvironment(event.target.value)}
                disabled={syncing}
                className={inputClass}
                aria-label="Woohoo environment"
            >
                <option value="sandbox">Sandbox</option>
                <option value="production">Production</option>
            </select>

            <button
                type="button"
                onClick={syncProducts}
                disabled={syncing}
                className={`${primaryButton} w-full sm:w-auto`}
            >
                <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
                {syncing ? "Syncing..." : "Sync Woohoo"}
            </button>
        </div>
    );

    return (
        <div className="w-full min-w-0 space-y-4 sm:space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8F5EF] text-[#51232D]">
                        <Package size={19} />
                    </div>
                    <div className="min-w-0">
                        <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                            Gift Card Products
                        </h1>
                        <p className="mt-0.5 text-[11px] leading-5 text-slate-500 sm:text-xs">
                            Manage products, upload images, assign categories and synchronize Woohoo products.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <button
                        type="button"
                        onClick={openAddModal}
                        className={`${primaryButton} w-full sm:w-auto`}
                    >
                        <Plus size={15} />
                        Add Product
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            fetchProducts();
                            fetchCategories();
                        }}
                        disabled={loading || syncing}
                        className={`${secondaryButton} w-full sm:w-auto`}
                    >
                        <RotateCcw size={14} className={loading ? "animate-spin" : ""} />
                        Refresh Products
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

            {notice && (
                <div className="flex min-w-0 items-start justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-700">
                    <span className="flex min-w-0 items-start gap-2">
                        <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                        <span className="break-words">{notice}</span>
                    </span>
                    <button
                        type="button"
                        onClick={() => setNotice("")}
                        className="shrink-0 rounded-md p-1 hover:bg-emerald-100"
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

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-slate-100 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-4">
                    <div className="flex items-center gap-3">
                        <label className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-slate-50 transition hover:border-[#B89559] hover:bg-[#F8F5EF]">
                            <input
                                ref={selectAllRef}
                                type="checkbox"
                                checked={allProductsSelected}
                                onChange={toggleSelectAllProducts}
                                disabled={loading || bulkActivating || selectableProductIds.length === 0}
                                className="sr-only"
                                aria-label="Select all products"
                            />
                            {allProductsSelected ? (
                                <CheckSquare size={19} className="text-[#51232D]" />
                            ) : someProductsSelected ? (
                                <span className="flex h-[17px] w-[17px] items-center justify-center rounded border border-[#51232D] bg-[#51232D] text-white">
                                    <span className="h-0.5 w-2.5 rounded bg-white" />
                                </span>
                            ) : (
                                <Square size={19} className="text-slate-400" />
                            )}
                        </label>

                        <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-800">
                                Product Selection
                            </p>
                            <p className="mt-0.5 text-[10px] text-slate-500">
                                {loading
                                    ? "Loading products..."
                                    : `${selectedCount} of ${selectableProductIds.length} products selected`}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <button
                            type="button"
                            onClick={toggleSelectAllProducts}
                            disabled={loading || bulkActivating || selectableProductIds.length === 0}
                            className={secondaryButton}
                        >
                            {allProductsSelected ? <X size={14} /> : <CheckSquare size={14} />}
                            {allProductsSelected ? "Deselect All" : "Select All"}
                        </button>

                        <button
                            type="button"
                            onClick={clearSelection}
                            disabled={selectedCount === 0 || bulkActivating}
                            className={secondaryButton}
                        >
                            Clear Selection
                        </button>

                        <button
                            type="button"
                            onClick={activateSelectedProducts}
                            disabled={selectedCount === 0 || bulkActivating}
                            className={primaryButton}
                        >
                            {bulkActivating ? (
                                <RefreshCw size={14} className="animate-spin" />
                            ) : (
                                <CheckCircle2 size={14} />
                            )}
                            {bulkActivating ? "Activating..." : "Activate Selected"}
                            {selectedCount > 0 && (
                                <span className="ml-0.5 rounded-md bg-white/15 px-1.5 py-0.5 text-[10px]">
                                    {selectedCount}
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                <div className="px-3.5 py-2.5 sm:px-4">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#B89559]" />
                            Select individual products using the checkbox in each row.
                        </span>
                        <span className="hidden text-slate-300 sm:inline">|</span>
                        <span>Select All applies to all loaded products.</span>
                    </div>
                </div>
            </div>

            <div className="w-full min-w-0">
                <DataTable
                    title="All Products"
                    description="Manage products, uploaded images and assigned categories."
                    columns={columns}
                    data={tableData}
                    loading={loading}
                    filterOptions={filterOptions}
                    filterKey="tableStatus"
                    searchPlaceholder="Search name, SKU, brand..."
                    emptyMessage="No products found. Add a product or sync Woohoo products to get started."
                    pageSizeOptions={[10, 25, 50, 100]}
                    defaultPageSize={10}
                    exportFileName="woohoo-products"
                    exportColumns={exportColumns}
                    onRefresh={fetchProducts}
                    toolbarActions={toolbarActions}
                />
            </div>

            {selectedProduct && (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
                    onClick={() => setSelectedProduct(null)}
                >
                    <div
                        className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-slate-200 bg-white shadow-2xl sm:rounded-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-4 py-3.5 sm:px-5">
                            <div className="flex items-center gap-2">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F8F5EF] text-[#51232D]">
                                    <Sparkles size={15} />
                                </div>
                                <h3 className="text-sm font-bold text-slate-900">
                                    Product Details
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedProduct(null)}
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="p-4 sm:p-5">
                            <div className="mb-5 flex items-center gap-3">
                                <ProductImage
                                    product={selectedProduct}
                                    size="h-14 w-14 sm:h-16 sm:w-16"
                                />
                                <div className="min-w-0 flex-1">
                                    <h4 className="break-words text-sm font-bold text-slate-900">
                                        {getProductName(selectedProduct)}
                                    </h4>
                                    <div className="mt-1 flex flex-wrap items-center gap-1">
                                        <span className="text-[10px] text-slate-500">
                                            SKU: {getProductSku(selectedProduct)}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => copyText(getProductSku(selectedProduct))}
                                            className="rounded p-1 text-slate-400 hover:bg-slate-100"
                                        >
                                            <Copy size={12} />
                                        </button>
                                    </div>
                                    <div className="mt-2">
                                        <StatusBadge status={getProductStatus(selectedProduct)} />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
                                <DetailItem label="Product ID" value={getProductId(selectedProduct)} icon={Hash} />
                                <DetailItem label="SKU" value={getProductSku(selectedProduct)} icon={Tag} />
                                <DetailItem label="Currency" value={`${getCurrency(selectedProduct)} ${getCurrencyCode(selectedProduct)}`.trim()} icon={IndianRupee} />
                                <DetailItem label="Minimum Price" value={formatPrice(getMinPrice(selectedProduct))} icon={IndianRupee} />
                                <DetailItem label="Maximum Price" value={formatPrice(getMaxPrice(selectedProduct))} icon={IndianRupee} />
                                <DetailItem label="Brand" value={getBrand(selectedProduct)} icon={ShoppingBag} />
                                <DetailItem label="Product Type" value={getProductType(selectedProduct)} icon={Tag} />
                                <DetailItem label="Last Synced" value={formatDate(getLastSync(selectedProduct))} icon={CalendarDays} />
                                <DetailItem label="Created At" value={formatDate(selectedProduct.createdAt || selectedProduct.created_at)} icon={CalendarDays} />
                            </div>

                            <div className="mt-4 rounded-xl border border-slate-200 p-3">
                                <div className="mb-2 flex items-center justify-between gap-2">
                                    <p className="text-[11px] font-bold text-slate-700">
                                        Assigned Categories
                                    </p>
                                    <span className="rounded-full bg-[#F8F5EF] px-2 py-1 text-[9px] font-bold text-[#51232D]">
                                        {getProductCategoryIds(selectedProduct).length} Selected
                                    </span>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    {getProductCategoryIds(selectedProduct).length ? (
                                        getProductCategoryIds(selectedProduct).map((id) => (
                                            <span
                                                key={id}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCC18F]/50 bg-[#F8F5EF] px-2.5 py-1.5 text-[10px] font-semibold text-[#51232D]"
                                            >
                                                <Layers3 size={11} />
                                                {categoryMap[id] || "Unknown Category"}
                                            </span>
                                        ))
                                    ) : (
                                        <p className="text-[10px] text-slate-400">
                                            No category assigned.
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="mt-4">
                                <p className="mb-2 text-[11px] font-semibold text-slate-700">
                                    Description
                                </p>
                                <p className="whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs leading-5 text-slate-500">
                                    {getDescription(selectedProduct) || "No description available."}
                                </p>
                            </div>

                            <div className="mt-4">
                                <p className="mb-2 text-[11px] font-semibold text-slate-700">
                                    How to Use
                                </p>
                                <p className="whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs leading-5 text-slate-500">
                                    {getHowToUse(selectedProduct) || "No instructions available."}
                                </p>
                            </div>

                            <div className="mt-4">
                                <p className="mb-2 text-[11px] font-semibold text-slate-700">
                                    Validity
                                </p>
                                <p className="break-words rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs leading-5 text-slate-500">
                                    {getValidity(selectedProduct)}
                                </p>
                            </div>

                            <div className="mt-4">
                                <p className="mb-2 text-[11px] font-semibold text-slate-700">
                                    Terms & Conditions
                                </p>
                                <p className="whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs leading-5 text-slate-500">
                                    {getTermsAndConditions(selectedProduct) || "No terms and conditions available."}
                                </p>
                            </div>

                            {getDenominations(selectedProduct).length > 0 && (
                                <div className="mt-4">
                                    <p className="mb-2 text-[11px] font-semibold text-slate-700">
                                        Available Denominations
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {getDenominations(selectedProduct).map((value, index) => {
                                            const amount =
                                                typeof value === "object"
                                                    ? value.value ?? value.amount
                                                    : value;

                                            return (
                                                <span
                                                    key={`${amount}-${index}`}
                                                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[10px] font-semibold text-slate-700"
                                                >
                                                    {getCurrency(selectedProduct)} {formatPrice(amount)}
                                                </span>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {getProductImage(selectedProduct) && (
                                <div className="mt-4">
                                    <p className="mb-2 text-[11px] font-semibold text-slate-700">
                                        Product Image
                                    </p>
                                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                                        <ProductImage product={selectedProduct} size="h-12 w-12" />
                                        <a
                                            href={getProductImage(selectedProduct)}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex min-w-0 items-center gap-1 break-all text-[11px] font-semibold text-[#51232D]"
                                        >
                                            Open image
                                            <ExternalLink size={12} />
                                        </a>
                                    </div>
                                </div>
                            )}

                            {selectedProduct.url && (
                                <div className="mt-4">
                                    <p className="mb-2 text-[11px] font-semibold text-slate-700">
                                        Product URL
                                    </p>
                                    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                                        <span className="min-w-0 break-all text-[10px] text-slate-600">
                                            {selectedProduct.url}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => copyText(selectedProduct.url)}
                                            className="shrink-0 rounded-md p-1.5 text-slate-400 hover:bg-white"
                                        >
                                            <Copy size={13} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="sticky bottom-0 flex justify-end border-t border-slate-100 bg-white px-4 py-3 sm:px-5">
                            <button
                                type="button"
                                onClick={() => setSelectedProduct(null)}
                                className={`${primaryButton} w-full sm:w-auto`}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {(editingProduct || isAddingProduct) && (
                <div
                    className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
                    onClick={closeEditModal}
                >
                    <div
                        className="max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-slate-200 bg-white shadow-2xl sm:rounded-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-100 bg-white px-4 py-3.5 sm:px-5">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F8F5EF] text-[#51232D]">
                                    {isAddingProduct ? (
                                        <ImagePlus size={16} />
                                    ) : (
                                        <Pencil size={16} />
                                    )}
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">
                                        {isAddingProduct ? "Add New Product" : "Edit Product"}
                                    </h3>
                                    <p className="mt-0.5 text-[10px] text-slate-500">
                                        {isAddingProduct
                                            ? "Enter product details to add a new product."
                                            : "Update product information, image and categories."}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={closeEditModal}
                                disabled={saving}
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={updateProduct} className="space-y-4 p-4 sm:p-5">
                            {!isAddingProduct && editingProduct && (
                                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                                    <ProductImage product={editingProduct} size="h-12 w-12" />
                                    <div className="min-w-0">
                                        <p className="break-words text-xs font-bold text-slate-800">
                                            {getProductName(editingProduct)}
                                        </p>
                                        <p className="mt-1 text-[10px] text-slate-500">
                                            SKU: {getProductSku(editingProduct)}
                                        </p>
                                    </div>
                                </div>
                            )}

                            <div className="rounded-xl border border-slate-200 p-3.5">
                                <div className="mb-3">
                                    <p className="text-xs font-bold text-slate-800">
                                        Basic Product Information
                                    </p>
                                    <p className="mt-1 text-[10px] text-slate-400">
                                        Enter product name, SKU, brand and product type.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                                            Product Name <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={editName}
                                            onChange={(event) => setEditName(event.target.value)}
                                            placeholder="Enter product name"
                                            className={inputClass}
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                                            SKU <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={editSku}
                                            onChange={(event) => setEditSku(event.target.value)}
                                            placeholder="Enter product SKU"
                                            className={inputClass}
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                                            Brand Name
                                        </label>
                                        <input
                                            type="text"
                                            value={editBrand}
                                            onChange={(event) => setEditBrand(event.target.value)}
                                            placeholder="Enter brand name"
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                                            Product Type <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            value={editType}
                                            onChange={(event) => setEditType(event.target.value)}
                                            className={inputClass}
                                            required
                                        >
                                            <option value="online">Online</option>
                                            <option value="offline">Offline</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-xl border border-slate-200 p-3.5">
                                <div className="mb-3">
                                    <p className="text-xs font-bold text-slate-800">
                                        Product Description
                                    </p>
                                    <p className="mt-1 text-[10px] text-slate-400">
                                        Add product description and usage information.
                                    </p>
                                </div>

                                <div className="space-y-3">
                                    <div>
                                        <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                                            Description <span className="text-red-500">*</span>
                                        </label>
                                        <textarea
                                            value={editDescription}
                                            onChange={(event) => setEditDescription(event.target.value)}
                                            placeholder="Enter product description"
                                            rows={3}
                                            className={textareaClass}
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                                            How to Use <span className="text-red-500">*</span>
                                        </label>
                                        <textarea
                                            value={editHowToUse}
                                            onChange={(event) => setEditHowToUse(event.target.value)}
                                            placeholder="Enter instructions for using this product"
                                            rows={3}
                                            className={textareaClass}
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                                            Validity <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={editValidity}
                                            onChange={(event) => setEditValidity(event.target.value)}
                                            placeholder="Enter product validity"
                                            className={inputClass}
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                                            Terms & Conditions <span className="text-red-500">*</span>
                                        </label>
                                        <textarea
                                            value={editTermsAndConditions}
                                            onChange={(event) => setEditTermsAndConditions(event.target.value)}
                                            placeholder="Enter terms and conditions"
                                            rows={4}
                                            className={textareaClass}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-xl border border-slate-200 p-3.5">
                                <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                                    Product Status
                                </label>
                                <select
                                    value={editStatus}
                                    onChange={(event) => setEditStatus(event.target.value)}
                                    className={inputClass}
                                    required
                                >
                                    <option value="new">New</option>
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>

                            <div className="rounded-xl border border-slate-200 p-3.5">
                                <div className="mb-3 flex items-center justify-between gap-2">
                                    <div>
                                        <label className="text-xs font-bold text-slate-800">
                                            Assign Categories
                                        </label>
                                        <p className="mt-1 text-[10px] text-slate-400">
                                            Select multiple categories for this product.
                                        </p>
                                    </div>
                                    <span className="shrink-0 rounded-full bg-[#F8F5EF] px-2.5 py-1 text-[10px] font-bold text-[#51232D]">
                                        {editCategoryIds.length} Selected
                                    </span>
                                </div>

                                <div className="relative mb-3">
                                    <Search
                                        size={14}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />
                                    <input
                                        type="search"
                                        value={categorySearch}
                                        onChange={(event) => setCategorySearch(event.target.value)}
                                        placeholder="Search categories..."
                                        className={`${inputClass} pl-9`}
                                    />
                                </div>

                                {categoriesLoading ? (
                                    <div className="flex items-center justify-center gap-2 rounded-lg bg-slate-50 py-8 text-xs text-slate-500">
                                        <RefreshCw size={14} className="animate-spin" />
                                        Loading categories...
                                    </div>
                                ) : categories.length === 0 ? (
                                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-8 text-center">
                                        <Layers3 size={22} className="mx-auto mb-2 text-slate-400" />
                                        <p className="text-xs font-semibold text-slate-600">
                                            No categories available
                                        </p>
                                        <p className="mt-1 text-[10px] text-slate-400">
                                            Please create categories first.
                                        </p>
                                    </div>
                                ) : filteredCategories.length === 0 ? (
                                    <div className="rounded-lg bg-slate-50 py-6 text-center text-xs text-slate-500">
                                        No matching categories found.
                                    </div>
                                ) : (
                                    <div className="max-h-56 space-y-1 overflow-y-auto pr-1">
                                        {filteredCategories.map((category) => {
                                            const id = String(getCategoryId(category));
                                            const checked = editCategoryIds.includes(id);

                                            return (
                                                <button
                                                    key={id}
                                                    type="button"
                                                    onClick={() => toggleCategory(id)}
                                                    className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition ${
                                                        checked
                                                            ? "border-[#B89559] bg-[#F8F5EF]"
                                                            : "border-transparent bg-white hover:border-slate-200 hover:bg-slate-50"
                                                    }`}
                                                >
                                                    <span className="flex min-w-0 items-center gap-2.5">
                                                        <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                                            checked
                                                                ? "border-[#51232D] bg-[#51232D] text-white"
                                                                : "border-slate-300 bg-white"
                                                        }`}>
                                                            {checked && <Check size={11} />}
                                                        </span>
                                                        <span className="min-w-0">
                                                            <span className="block truncate text-[11px] font-semibold text-slate-700">
                                                                {getCategoryName(category)}
                                                            </span>
                                                            <span className="mt-0.5 block text-[9px] text-slate-400">
                                                                {String(category.status || "active").toLowerCase() === "inactive"
                                                                    ? "Inactive category"
                                                                    : "Available category"}
                                                            </span>
                                                        </span>
                                                    </span>
                                                    {checked && (
                                                        <CheckCircle2 size={15} className="shrink-0 text-[#51232D]" />
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}

                                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                                    <p className="text-[10px] text-slate-500">
                                        {editCategoryIds.length
                                            ? `${editCategoryIds.length} categories selected`
                                            : "No categories selected"}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => setEditCategoryIds([])}
                                        disabled={editCategoryIds.length === 0}
                                        className="text-[10px] font-semibold text-[#51232D] hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        Clear Selection
                                    </button>
                                </div>
                            </div>

                            <div className="rounded-xl border border-slate-200 p-3.5">
                                <div className="mb-3 flex items-center justify-between gap-2">
                                    <div>
                                        <p className="text-xs font-bold text-slate-800">
                                            Product Image
                                        </p>
                                        <p className="mt-1 text-[10px] text-slate-400">
                                            Upload JPG, PNG or WEBP. Maximum size 5 MB.
                                        </p>
                                    </div>
                                    <span className="rounded-full bg-[#F8F5EF] px-2 py-1 text-[9px] font-semibold text-[#51232D]">
                                        Optional
                                    </span>
                                </div>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
                                    className="hidden"
                                    onChange={handleImageChange}
                                />

                                <div className="flex min-h-40 items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3">
                                    {editImagePreview ? (
                                        <div className="flex w-full flex-col items-center gap-3">
                                            <img
                                                src={editImagePreview}
                                                alt="Product preview"
                                                className="max-h-36 max-w-full rounded-lg object-contain"
                                            />
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-semibold text-emerald-700">
                                                <CheckCircle2 size={11} />
                                                Image selected
                                            </span>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center gap-2 text-slate-400">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-sm">
                                                <ImagePlus size={22} />
                                            </div>
                                            <span className="text-[10px] font-medium">
                                                No image selected
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-3 flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className={`${secondaryButton} flex-1`}
                                    >
                                        <Upload size={14} />
                                        {editImagePreview ? "Change Image" : "Upload Image"}
                                    </button>

                                    {editImagePreview && (
                                        <button
                                            type="button"
                                            onClick={handleRemoveImage}
                                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3.5 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                                        >
                                            <Trash2 size={14} />
                                            Remove
                                        </button>
                                    )}
                                </div>

                                {editImageFile && (
                                    <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2">
                                        <span className="min-w-0 truncate text-[10px] font-medium text-slate-600">
                                            {editImageFile.name}
                                        </span>
                                        <span className="shrink-0 text-[9px] text-slate-400">
                                            {(editImageFile.size / 1024 / 1024).toFixed(2)} MB
                                        </span>
                                    </div>
                                )}

                                {removeImage && (
                                    <p className="mt-2 text-[10px] font-medium text-red-600">
                                        Current image will be removed after saving.
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeEditModal}
                                    disabled={saving}
                                    className={`${secondaryButton} w-full sm:w-auto`}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving || categoriesLoading}
                                    className={`${primaryButton} w-full sm:w-auto`}
                                >
                                    {saving ? (
                                        <RefreshCw size={14} className="animate-spin" />
                                    ) : (
                                        <Save size={14} />
                                    )}
                                    {saving
                                        ? (isAddingProduct ? "Adding Product..." : "Saving...")
                                        : (isAddingProduct ? "Add Product" : "Save Changes")}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
