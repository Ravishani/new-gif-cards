
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
    Search,
    UserRound,
    Menu,
    X,
    ChevronDown,
    ChevronRight,
    ChevronLeft,
    Gift,
    Heart,
    Cake,
    PartyPopper,
    Sparkles,
    Flower2,
    Gem,
    ArrowUpRight,
    ShieldCheck,
    Star,
    LogIn,
    UserPlus,
    LogOut,
    LoaderCircle,
    Package,
} from "lucide-react";

import CartDropdown from "../components/CartDropdown";
import AuthModal from "../components/AuthModal";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_BASE = `${API_URL}/api`;

const occasions = [
    { title: "Birthday", href: "/occasions/birthday", icon: Cake },
    { title: "Anniversary", href: "/occasions/anniversary", icon: Heart },
    { title: "Wedding", href: "/occasions/wedding", icon: Gem },
    { title: "Festivals", href: "/occasions/festivals", icon: PartyPopper },
];

const customerLinks = [
    { title: "My Profile", href: "/profile", icon: UserRound },
];

const getArray = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.products)) return data.products;
    if (Array.isArray(data?.categories)) return data.categories;
    if (Array.isArray(data?.results)) return data.results;
    if (Array.isArray(data?.data?.products)) return data.data.products;
    if (Array.isArray(data?.data?.categories)) return data.data.categories;
    if (Array.isArray(data?.results?.products)) return data.results.products;
    return [];
};

const getProductName = (item) =>
    item?.product_name ||
    item?.name ||
    item?.title ||
    item?.product?.name ||
    "Gift Card";

const getProductImage = (item) =>
    item?.brand_logo ||
    item?.image ||
    item?.product_image ||
    item?.product?.brand_logo ||
    item?.product?.image ||
    "";

const getProductSlug = (item) =>
    item?.url ||
    item?.slug ||
    item?.sku ||
    item?._id;

const getCategoryName = (item) =>
    item?.category_name ||
    item?.name ||
    item?.title ||
    item?.category ||
    "Category";

const getCategorySlug = (item) =>
    item?.slug ||
    item?.url ||
    item?.category_slug ||
    item?._id;

export default function Header({
    cartItems = [],
    onUpdateQuantity,
    onRemoveItem,
}) {
    const [activeDesktopMenu, setActiveDesktopMenu] = useState(null);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchValue, setSearchValue] = useState("");
    const [mobileOpen, setMobileOpen] = useState(false);
    const [activeSubmenu, setActiveSubmenu] = useState(null);
    const [accountOpen, setAccountOpen] = useState(false);
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [authMode, setAuthMode] = useState("login");
    const [loggedInUser, setLoggedInUser] = useState(null);
    const [authChecking, setAuthChecking] = useState(true);
    const [logoutLoading, setLogoutLoading] = useState(false);

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [productsLoading, setProductsLoading] = useState(true);
    const [categoriesLoading, setCategoriesLoading] = useState(true);

    const searchRef = useRef(null);
    const searchInputRef = useRef(null);
    const accountRef = useRef(null);

    const closeMobileMenu = () => {
        setMobileOpen(false);
        setActiveSubmenu(null);
    };

    const closeAuth = () => setIsAuthOpen(false);

    const openAuth = (mode) => {
        setAuthMode(mode);
        setIsAuthOpen(true);
        setAccountOpen(false);
        setMobileOpen(false);
        setActiveSubmenu(null);
        setSearchOpen(false);
        setActiveDesktopMenu(null);
    };

    // Fetch all gift card products and categories
    useEffect(() => {
        let cancelled = false;

        const fetchProducts = async () => {
            try {
                setProductsLoading(true);

                const response = await fetch(`${API_BASE}/products`, {
                    method: "GET",
                    headers: { Accept: "application/json" },
                    cache: "no-store",
                });

                const data = await response.json().catch(() => null);

                if (!response.ok) {
                    throw new Error(data?.message || "Unable to load products");
                }

                const list = getArray(data);

                if (!cancelled) {
                    setProducts(
                        list.filter((item) => getProductSlug(item))
                    );
                }
            } catch (error) {
                console.error("Header products error:", error);
                if (!cancelled) setProducts([]);
            } finally {
                if (!cancelled) setProductsLoading(false);
            }
        };

        const fetchCategories = async () => {
            try {
                setCategoriesLoading(true);

                const response = await fetch(`${API_BASE}/categories`, {
                    method: "GET",
                    headers: { Accept: "application/json" },
                    cache: "no-store",
                });

                const data = await response.json().catch(() => null);

                if (!response.ok) {
                    throw new Error(data?.message || "Unable to load categories");
                }

                const list = getArray(data);

                if (!cancelled) {
                    setCategories(
                        list.filter((item) => getCategorySlug(item))
                    );
                }
            } catch (error) {
                console.error("Header categories error:", error);
                if (!cancelled) setCategories([]);
            } finally {
                if (!cancelled) setCategoriesLoading(false);
            }
        };

        fetchProducts();
        fetchCategories();

        return () => {
            cancelled = true;
        };
    }, []);

    const giftCardItems = products.map((item) => ({
        title: getProductName(item),
        description:
            item?.description ||
            item?.short_description ||
            item?.brand_name ||
            "Explore this gift card",
        image: getProductImage(item),
        href: `/gift-cards/${encodeURIComponent(getProductSlug(item))}`,
        original: item,
    }));

    const categoryItems = categories.map((item) => ({
        title: getCategoryName(item),
        description:
            item?.description ||
            item?.short_description ||
            "Explore this category",
        image:
            item?.image ||
            item?.category_image ||
            item?.icon ||
            "",
        href: `/categories/${encodeURIComponent(getCategorySlug(item))}`,
        original: item,
    }));

    const desktopMenus = {
        "Gift Cards": {
            eyebrow: "THE GIFT COLLECTION",
            heading: "A gift for every kind of joy.",
            description:
                "Explore thoughtful gift cards from brands they already love.",
            items: giftCardItems,
            loading: productsLoading,
            featuredTitle: "The perfect gift, every time.",
            featuredDescription:
                "Let them choose something they truly love.",
            featuredLink: "/gift-cards",
            featuredLabel: "Explore Gift Cards",
            icon: Gift,
            emptyText: "No gift cards available right now.",
        },
        Categories: {
            eyebrow: "EXPLORE BY CATEGORY",
            heading: "Find something meaningful.",
            description:
                "From little surprises to unforgettable celebrations.",
            items: categoryItems,
            loading: categoriesLoading,
            featuredTitle: "Make every moment special.",
            featuredDescription:
                "Discover thoughtful picks for every occasion.",
            featuredLink: "/categories",
            featuredLabel: "View All Categories",
            icon: Sparkles,
            emptyText: "No categories available right now.",
        },
    };

    const normalizeCustomer = (user) => {
        if (!user) return null;

        const originalRole = user.originalRole || user.role;

        if (originalRole === "admin") return null;

        if (!["user", "customer"].includes(originalRole)) {
            return null;
        }

        return {
            ...user,
            role: "customer",
            originalRole,
        };
    };

    const clearCustomerSession = () => {
        setLoggedInUser(null);
    };

    useEffect(() => {
        let cancelled = false;

        const verifySession = async () => {
            try {
                const response = await fetch(
                    `${API_BASE}/auth/profile`,
                    {
                        method: "GET",
                        credentials: "include",
                        headers: { Accept: "application/json" },
                        cache: "no-store",
                    }
                );

                const data = await response.json().catch(() => null);

                if (!response.ok || !data?.status) {
                    if (!cancelled) clearCustomerSession();
                    return;
                }

                const profileUser =
                    data.user ||
                    data.data?.user ||
                    data.profile ||
                    data.data;

                const customer = normalizeCustomer(profileUser);

                if (!cancelled) setLoggedInUser(customer);
            } catch (error) {
                console.error("Authentication verification error:", error);

                if (!cancelled) clearCustomerSession();
            } finally {
                if (!cancelled) setAuthChecking(false);
            }
        };

        verifySession();

        return () => {
            cancelled = true;
        };
    }, []);

    const handleLogout = async () => {
        if (logoutLoading) return;

        setLogoutLoading(true);

        try {
            const response = await fetch(`${API_BASE}/auth/logout`, {
                method: "POST",
                credentials: "include",
                headers: { Accept: "application/json" },
            });

            if (!response.ok) {
                console.error("Logout request failed.");
            }
        } catch (error) {
            console.error("Logout API error:", error);
        } finally {
            clearCustomerSession();
            setAccountOpen(false);
            setMobileOpen(false);
            setActiveSubmenu(null);
            setLogoutLoading(false);
            window.location.href = "/";
        }
    };

    const handleAuthSuccess = ({ user }) => {
        const customer = normalizeCustomer(user);

        if (!customer) {
            setLoggedInUser(null);
            setIsAuthOpen(false);
            return;
        }

        setLoggedInUser(customer);
        setIsAuthOpen(false);
        setAccountOpen(false);
    };

    const openSearch = () => {
        setSearchOpen(true);
        setAccountOpen(false);
        setActiveDesktopMenu(null);

        setTimeout(() => {
            searchInputRef.current?.focus();
        }, 100);
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                searchRef.current &&
                !searchRef.current.contains(event.target)
            ) {
                setSearchOpen(false);
            }

            if (
                accountRef.current &&
                !accountRef.current.contains(event.target)
            ) {
                setAccountOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setSearchOpen(false);
                setAccountOpen(false);
                setActiveDesktopMenu(null);
                closeMobileMenu();
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    useEffect(() => {
        document.body.style.overflow = mobileOpen ? "hidden" : "";

        return () => {
            document.body.style.overflow = "";
        };
    }, [mobileOpen]);

    const handleSearch = (event) => {
        event.preventDefault();

        const query = searchValue.trim();

        if (query) {
            window.location.href = `/search?q=${encodeURIComponent(query)}`;
        }
    };

    const renderMenuItem = (item, onClick) => (
        <Link
            key={item.href}
            href={item.href}
            onClick={onClick}
            className="group flex min-w-0 items-center gap-3 rounded-lg border border-transparent p-2.5 transition hover:border-[#eee2d8] hover:bg-[#fcf9f6]"
        >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#f0e8e2] bg-[#f8f1eb] text-[#95684d]">
                {item.image ? (
                    <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-contain p-1"
                        loading="lazy"
                    />
                ) : (
                    <Gift size={19} strokeWidth={1.6} />
                )}
            </span>

            <span className="min-w-0 flex-1">
                <span className="block truncate text-[11px] font-semibold text-[#51232d] transition group-hover:text-[#a77d55]">
                    {item.title}
                </span>

                {item.description && (
                    <span className="mt-1 block truncate text-[9px] text-[#9a8981]">
                        {item.description}
                    </span>
                )}
            </span>

            <ChevronRight
                size={14}
                className="shrink-0 text-[#b6a49a] transition group-hover:text-[#a77d55]"
            />
        </Link>
    );

    const renderMegaMenu = (menuName) => {
        const menu = desktopMenus[menuName];

        if (!menu) return null;

        const FeaturedIcon = menu.icon;

        return (
            <div
                className="absolute left-1/2 top-full z-50 w-[850px] max-w-[calc(100vw-32px)] -translate-x-1/2 pt-4"
                onMouseEnter={() => setActiveDesktopMenu(menuName)}
            >
                <div className="overflow-hidden rounded-xl border border-[#e9ded4] bg-white shadow-[0_18px_55px_rgba(50,25,25,0.14)] animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="grid grid-cols-[245px_1fr]">
                        <div className="relative flex flex-col justify-between overflow-hidden bg-[#f8f3ed] p-6">
                            <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full border border-[#d9c5a6]/40" />
                            <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full border border-[#d9c5a6]/40" />

                            <div className="relative">
                                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#8b5a3c] shadow-sm">
                                    <FeaturedIcon size={21} strokeWidth={1.6} />
                                </div>

                                <span className="text-[9px] font-semibold tracking-[2px] text-[#a77d55]">
                                    {menu.eyebrow}
                                </span>

                                <h3 className="mt-3 font-serif text-[25px] leading-[1.2] text-[#51232d]">
                                    {menu.heading}
                                </h3>

                                <p className="mt-3 text-[11px] leading-5 text-[#806e67]">
                                    {menu.description}
                                </p>
                            </div>

                            <Link
                                href={menu.featuredLink}
                                onClick={() => setActiveDesktopMenu(null)}
                                className="group relative mt-7 block overflow-hidden rounded-lg bg-[#51232d] p-4 text-white transition hover:bg-[#682f3b]"
                            >
                                <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full border border-white/10" />

                                <span className="relative block text-[13px] font-medium">
                                    {menu.featuredTitle}
                                </span>

                                <span className="relative mt-1 block text-[10px] leading-4 text-white/65">
                                    {menu.featuredDescription}
                                </span>

                                <span className="relative mt-4 inline-flex items-center gap-2 text-[10px] font-semibold tracking-wide text-[#e6c99b]">
                                    {menu.featuredLabel}
                                    <ArrowUpRight size={13} />
                                </span>
                            </Link>
                        </div>

                        <div className="p-6">
                            <div className="mb-4 flex items-center justify-between">
                                <div>
                                    <p className="text-[13px] font-semibold text-[#51232d]">
                                        {menuName === "Gift Cards"
                                            ? "All Gift Cards"
                                            : "Explore Categories"}
                                    </p>

                                    <p className="mt-1 text-[10px] text-[#998780]">
                                        {menuName === "Gift Cards"
                                            ? "Choose from our available gift cards"
                                            : "Find the perfect category for every moment"}
                                    </p>
                                </div>

                                <Link
                                    href={menu.featuredLink}
                                    onClick={() => setActiveDesktopMenu(null)}
                                    className="flex items-center gap-1 text-[10px] font-semibold text-[#a77d55] transition hover:text-[#51232d]"
                                >
                                    View all
                                    <ChevronRight size={13} />
                                </Link>
                            </div>

                            {menu.loading ? (
                                <div className="flex min-h-[190px] items-center justify-center gap-2 text-[11px] text-[#998780]">
                                    <LoaderCircle size={17} className="animate-spin" />
                                    Loading {menuName.toLowerCase()}...
                                </div>
                            ) : menu.items.length > 0 ? (
                                <div className="grid max-h-[340px] grid-cols-2 gap-x-3 gap-y-2 overflow-y-auto pr-1">
                                    {menu.items.map((item) =>
                                        renderMenuItem(item, () =>
                                            setActiveDesktopMenu(null)
                                        )
                                    )}
                                </div>
                            ) : (
                                <div className="flex min-h-[190px] flex-col items-center justify-center text-center">
                                    <Package size={25} className="text-[#c4aa91]" />
                                    <p className="mt-3 text-[11px] font-medium text-[#806e67]">
                                        {menu.emptyText}
                                    </p>
                                </div>
                            )}

                            <div className="mt-5 flex items-center justify-between border-t border-[#f0e8e2] pt-4">
                                <div className="flex items-center gap-2 text-[10px] text-[#8c7c74]">
                                    <ShieldCheck size={14} className="text-[#a77d55]" />
                                    Thoughtful gifting, always
                                </div>

                                <div className="flex items-center gap-1 text-[10px] text-[#a77d55]">
                                    <Star size={12} fill="currentColor" />
                                    Made to delight
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const renderMobileSubmenu = () => {
        const menuItems = {
            "Gift Cards": giftCardItems,
            Categories: categoryItems,
            Occasions: occasions,
        };

        const loading =
            activeSubmenu === "Gift Cards"
                ? productsLoading
                : activeSubmenu === "Categories"
                    ? categoriesLoading
                    : false;

        const items = menuItems[activeSubmenu] || [];

        return (
            <div className="absolute inset-0 z-20 flex flex-col bg-white">
                <div className="flex h-[68px] shrink-0 items-center gap-3 border-b border-[#eee5df] px-5">
                    <button
                        type="button"
                        onClick={() => setActiveSubmenu(null)}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f8f3ed] text-[#51232d]"
                    >
                        <ChevronLeft size={19} />
                    </button>

                    <div>
                        <p className="text-[14px] font-semibold text-[#51232d]">
                            {activeSubmenu}
                        </p>

                        <p className="text-[10px] text-[#9a8981]">
                            Explore our collection
                        </p>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto overscroll-contain p-5">
                    <p className="mb-3 text-[10px] font-semibold uppercase tracking-[1.5px] text-[#b18a68]">
                        Browse Collection
                    </p>

                    {loading ? (
                        <div className="flex items-center justify-center gap-2 py-12 text-[11px] text-[#998780]">
                            <LoaderCircle size={17} className="animate-spin" />
                            Loading...
                        </div>
                    ) : items.length > 0 ? (
                        <div className="space-y-2">
                            {items.map((item) => {
                                const ItemIcon = item.icon;

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={closeMobileMenu}
                                        className="flex items-center gap-3 rounded-xl border border-[#f0e8e2] p-3 transition hover:bg-[#faf6f2]"
                                    >
                                        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#f8f1eb] text-[#95684d]">
                                            {item.image ? (
                                                <img
                                                    src={item.image}
                                                    alt={item.title}
                                                    className="h-full w-full object-contain p-1"
                                                    loading="lazy"
                                                />
                                            ) : ItemIcon ? (
                                                <ItemIcon size={18} />
                                            ) : (
                                                <Gift size={18} />
                                            )}
                                        </span>

                                        <span className="min-w-0 flex-1">
                                            <span className="block text-[12px] font-semibold text-[#51232d]">
                                                {item.title}
                                            </span>

                                            {item.description && (
                                                <span className="mt-1 block truncate text-[10px] text-[#9a8981]">
                                                    {item.description}
                                                </span>
                                            )}
                                        </span>

                                        <ChevronRight size={16} className="text-[#b18a68]" />
                                    </Link>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="py-10 text-center text-[11px] text-[#998780]">
                            No items available right now.
                        </p>
                    )}
                </div>
            </div>
        );
    };

    const renderCustomerLinks = (mobile = false) => (
        <>
            {customerLinks.map((item) => {
                const ItemIcon = item.icon;

                return (
                    <Link
                        key={item.title}
                        href={item.href}
                        onClick={() => {
                            setAccountOpen(false);
                            if (mobile) closeMobileMenu();
                        }}
                        className={
                            mobile
                                ? "flex items-center gap-3 rounded-lg px-3 py-3 text-[11px] font-medium text-[#685650] transition hover:bg-[#faf6f2]"
                                : "flex items-center gap-3 rounded-lg px-3 py-3 text-[11px] font-medium text-[#685650] transition hover:bg-[#faf6f2] hover:text-[#51232d]"
                        }
                    >
                        <ItemIcon size={16} className="text-[#a77d55]" />
                        {item.title}
                        {!mobile && (
                            <ChevronRight size={14} className="ml-auto text-[#b6a49a]" />
                        )}
                    </Link>
                );
            })}
        </>
    );

    const renderAccountContent = (mobile = false) => {
        if (authChecking) {
            return (
                <div className="flex items-center justify-center gap-2 py-4 text-[11px] text-[#998780]">
                    <LoaderCircle size={15} className="animate-spin" />
                    Checking account...
                </div>
            );
        }

        if (loggedInUser) {
            return (
                <>
                    <div className="bg-[#f8f3ed] px-5 py-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#95684d]">
                                <UserRound size={19} />
                            </div>

                            <div className="min-w-0">
                                <p className="truncate text-[12px] font-semibold text-[#51232d]">
                                    {loggedInUser.name || "Welcome"}
                                </p>

                                <p className="mt-1 truncate text-[10px] text-[#998780]">
                                    {loggedInUser.email || "Customer account"}
                                </p>
                            </div>
                        </div>

                        <div className="mt-3 flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[1px] text-[#8a6848]">
                            <ShieldCheck size={13} />
                            Customer Account
                        </div>
                    </div>

                    <div className="p-2">
                        {renderCustomerLinks(mobile)}
                    </div>

                    <div className="border-t border-[#f0e8e2] p-3">
                        <button
                            type="button"
                            onClick={handleLogout}
                            disabled={logoutLoading}
                            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#f0dedb] text-[11px] font-semibold text-[#a64c45] transition hover:bg-[#fff3f1] disabled:opacity-60"
                        >
                            {logoutLoading ? (
                                <LoaderCircle size={15} className="animate-spin" />
                            ) : (
                                <LogOut size={15} />
                            )}

                            {logoutLoading ? "Signing Out..." : "Logout"}
                        </button>
                    </div>
                </>
            );
        }

        return (
            <>
                <div className="bg-[#f8f3ed] px-5 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#95684d]">
                            <UserRound size={19} />
                        </div>

                        <div>
                            <p className="text-[12px] font-semibold text-[#51232d]">
                                Welcome to Tranzift
                            </p>

                            <p className="mt-1 text-[10px] text-[#998780]">
                                Your gifting journey starts here
                            </p>
                        </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={() => openAuth("login")}
                            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-[#51232d] text-[10px] font-semibold text-[#51232d] transition hover:bg-white"
                        >
                            <LogIn size={14} />
                            Login
                        </button>

                        <button
                            type="button"
                            onClick={() => openAuth("register")}
                            className="flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#51232d] text-[10px] font-semibold text-white transition hover:bg-[#682f3b]"
                        >
                            <UserPlus size={14} />
                            Register
                        </button>
                    </div>
                </div>

                <div className="border-t border-[#f0e8e2] px-5 py-3">
                    <p className="text-center text-[9px] text-[#a3948c]">
                        Thoughtful gifting, made simple.
                    </p>
                </div>
            </>
        );
    };

    return (
        <>
            <div className="bg-[#51232d] px-3 py-2 text-center text-[9px] font-medium tracking-[1.2px] text-white sm:text-[10px]">
                A LITTLE SOMETHING SPECIAL, FOR EVERYONE YOU LOVE
            </div>

            <header
                className="sticky top-0 z-40 border-b border-[#eee5df] bg-[#fffdfa]"
                onMouseLeave={() => setActiveDesktopMenu(null)}
            >
                <div className="mx-auto flex h-[70px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:h-[78px] lg:px-10">
                    <div className="flex shrink-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="flex h-9 w-9 items-center justify-center text-[#51232d] lg:hidden"
                            aria-label="Open menu"
                        >
                            <Menu size={23} strokeWidth={1.7} />
                        </button>

                        <Link href="/" className="flex flex-col leading-none">
                            <span className="font-serif text-[29px] font-semibold tracking-[-1.5px] text-[#51232d] sm:text-[32px]">
                                Tranzift
                            </span>

                            <span className="mt-1 text-[7px] font-medium tracking-[3px] text-[#ad8a69]">
                                THOUGHTFUL GIFTING
                            </span>
                        </Link>
                    </div>

                    <nav className="hidden h-full items-center gap-7 lg:flex xl:gap-9">
                        <Link
                            href="/"
                            onMouseEnter={() => setActiveDesktopMenu(null)}
                            className="text-[12px] font-medium text-[#5d4640] transition hover:text-[#a77d55]"
                        >
                            Home
                        </Link>

                        {["Gift Cards", "Categories"].map((item) => (
                            <div
                                key={item}
                                className="flex h-full items-center"
                                onMouseEnter={() => setActiveDesktopMenu(item)}
                            >
                                <button
                                    type="button"
                                    onClick={() =>
                                        setActiveDesktopMenu(
                                            activeDesktopMenu === item ? null : item
                                        )
                                    }
                                    className={`flex h-full items-center gap-1.5 border-b-2 text-[12px] font-medium transition ${
                                        activeDesktopMenu === item
                                            ? "border-[#a77d55] text-[#51232d]"
                                            : "border-transparent text-[#5d4640] hover:text-[#a77d55]"
                                    }`}
                                >
                                    {item}

                                    <ChevronDown
                                        size={13}
                                        className={`transition-transform duration-200 ${
                                            activeDesktopMenu === item ? "rotate-180" : ""
                                        }`}
                                    />
                                </button>
                            </div>
                        ))}

                        <Link
                            href="/occasions"
                            onMouseEnter={() => setActiveDesktopMenu(null)}
                            className="text-[12px] font-medium text-[#5d4640] transition hover:text-[#a77d55]"
                        >
                            Occasions
                        </Link>

                        <Link
                            href="/corporate"
                            onMouseEnter={() => setActiveDesktopMenu(null)}
                            className="text-[12px] font-medium text-[#5d4640] transition hover:text-[#a77d55]"
                        >
                            Corporate
                        </Link>

                        <Link
                            href="/about"
                            onMouseEnter={() => setActiveDesktopMenu(null)}
                            className="text-[12px] font-medium text-[#5d4640] transition hover:text-[#a77d55]"
                        >
                            About Us
                        </Link>
                    </nav>

                    <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                        <div
                            ref={searchRef}
                            className={`relative hidden h-10 items-center rounded-full transition-all duration-300 lg:flex ${
                                searchOpen
                                    ? "w-[245px] border border-[#e9ded4] bg-white"
                                    : "w-10 border border-transparent"
                            }`}
                        >
                            <button
                                type="button"
                                onClick={() => {
                                    if (searchOpen) {
                                        setSearchOpen(false);
                                        setSearchValue("");
                                    } else {
                                        openSearch();
                                    }
                                }}
                                className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center text-[#51232d] transition hover:text-[#a77d55]"
                                aria-label="Search"
                            >
                                {searchOpen ? (
                                    <X size={18} strokeWidth={1.7} />
                                ) : (
                                    <Search size={19} strokeWidth={1.7} />
                                )}
                            </button>

                            <form
                                onSubmit={handleSearch}
                                className={`min-w-0 flex-1 overflow-hidden transition-all duration-300 ${
                                    searchOpen
                                        ? "mr-3 w-auto opacity-100"
                                        : "mr-0 w-0 opacity-0"
                                }`}
                            >
                                <input
                                    ref={searchInputRef}
                                    type="search"
                                    value={searchValue}
                                    onChange={(event) =>
                                        setSearchValue(event.target.value)
                                    }
                                    placeholder="Search gifts..."
                                    className="w-full border-0 bg-transparent p-0 text-[11px] text-[#51232d] outline-none placeholder:text-[#a99a92] focus:ring-0"
                                />
                            </form>
                        </div>

                        <div ref={accountRef} className="relative hidden sm:block">
                            <button
                                type="button"
                                onClick={() => {
                                    setAccountOpen((current) => !current);
                                    setSearchOpen(false);
                                    setActiveDesktopMenu(null);
                                }}
                                aria-label="My account"
                                aria-expanded={accountOpen}
                                className={`flex h-10 items-center gap-2 rounded-full px-2 transition ${
                                    accountOpen
                                        ? "bg-[#f8f1eb] text-[#a77d55]"
                                        : "text-[#51232d] hover:bg-[#f8f1eb]"
                                }`}
                            >
                                <UserRound size={19} strokeWidth={1.7} />

                                {loggedInUser && (
                                    <span className="max-w-[100px] truncate text-[10px] font-semibold text-[#51232d]">
                                        {loggedInUser.name?.split(" ")[0] || "Account"}
                                    </span>
                                )}
                            </button>

                            {accountOpen && (
                                <div className="absolute right-0 top-[calc(100%+14px)] z-[70] w-[270px] overflow-hidden rounded-xl border border-[#eee2d8] bg-white shadow-[0_18px_55px_rgba(50,25,25,0.15)] animate-in fade-in slide-in-from-top-2 duration-200">
                                    {renderAccountContent()}
                                </div>
                            )}
                        </div>

                        <CartDropdown
                            items={cartItems}
                            onUpdateQuantity={onUpdateQuantity}
                            onRemoveItem={onRemoveItem}
                        />
                    </div>
                </div>

                <div className="border-t border-[#eee5df] px-4 py-3 lg:hidden">
                    <form
                        onSubmit={handleSearch}
                        className="flex h-11 items-center gap-3 rounded-lg border border-[#eadfd5] bg-[#f8f3ed] px-4 transition focus-within:border-[#b89559] focus-within:bg-white"
                    >
                        <Search
                            size={18}
                            strokeWidth={1.7}
                            className="shrink-0 text-[#95684d]"
                        />

                        <input
                            type="search"
                            value={searchValue}
                            onChange={(event) => setSearchValue(event.target.value)}
                            placeholder="Search gift cards, brands & occasions..."
                            className="w-full border-0 bg-transparent p-0 text-[12px] text-[#51232d] outline-none placeholder:text-[#a99a92] focus:ring-0"
                        />

                        <button
                            type="submit"
                            className="shrink-0 text-[11px] font-semibold text-[#95684d]"
                        >
                            Search
                        </button>
                    </form>
                </div>

                {activeDesktopMenu && (
                    <div className="hidden lg:block">
                        {renderMegaMenu(activeDesktopMenu)}
                    </div>
                )}
            </header>

            <div
                className={`fixed inset-0 z-[60] lg:hidden ${
                    mobileOpen ? "visible" : "invisible"
                }`}
            >
                <div
                    onClick={closeMobileMenu}
                    className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${
                        mobileOpen ? "opacity-100" : "opacity-0"
                    }`}
                />

                <div
                    className={`absolute bottom-0 left-0 top-0 flex w-[85%] max-w-[380px] flex-col overflow-hidden bg-white shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        mobileOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
                >
                    <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-[#eee5df] px-5">
                        <Link
                            href="/"
                            onClick={closeMobileMenu}
                            className="font-serif text-[28px] font-semibold tracking-[-1px] text-[#51232d]"
                        >
                            Tranzift
                        </Link>

                        <button
                            type="button"
                            onClick={closeMobileMenu}
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f8f3ed] text-[#51232d]"
                            aria-label="Close menu"
                        >
                            <X size={19} />
                        </button>
                    </div>

                    <div className="relative flex-1 overflow-hidden">
                        <div
                            className={`absolute inset-0 flex flex-col overflow-y-auto overscroll-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                activeSubmenu
                                    ? "translate-x-full"
                                    : "translate-x-0"
                            }`}
                        >
                            <div className="p-5">
                                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[1.7px] text-[#b18a68]">
                                    Main Menu
                                </p>

                                <div className="space-y-1">
                                    <Link
                                        href="/"
                                        onClick={closeMobileMenu}
                                        className="flex h-12 items-center justify-between border-b border-[#f1eae5] text-[13px] font-medium text-[#51232d]"
                                    >
                                        Home
                                    </Link>

                                    {["Gift Cards", "Categories", "Occasions"].map(
                                        (item) => (
                                            <button
                                                key={item}
                                                type="button"
                                                onClick={() => setActiveSubmenu(item)}
                                                className="flex h-12 w-full items-center justify-between border-b border-[#f1eae5] text-left text-[13px] font-medium text-[#51232d]"
                                            >
                                                {item}
                                                <ChevronRight size={17} className="text-[#a77d55]" />
                                            </button>
                                        )
                                    )}

                                    <Link
                                        href="/corporate"
                                        onClick={closeMobileMenu}
                                        className="flex h-12 items-center justify-between border-b border-[#f1eae5] text-[13px] font-medium text-[#51232d]"
                                    >
                                        Corporate Gifts
                                        <ChevronRight size={16} className="text-[#a77d55]" />
                                    </Link>

                                    <Link
                                        href="/about"
                                        onClick={closeMobileMenu}
                                        className="flex h-12 items-center justify-between border-b border-[#f1eae5] text-[13px] font-medium text-[#51232d]"
                                    >
                                        About Us
                                        <ChevronRight size={16} className="text-[#a77d55]" />
                                    </Link>
                                </div>
                            </div>

                            <div className="px-5 pb-5">
                                <div className="mb-4 flex items-center justify-between">
                                    <p className="text-[10px] font-semibold uppercase tracking-[1.5px] text-[#b18a68]">
                                        Shop by Occasion
                                    </p>

                                    <Link
                                        href="/occasions"
                                        onClick={closeMobileMenu}
                                        className="text-[10px] font-semibold text-[#a77d55]"
                                    >
                                        View all
                                    </Link>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    {occasions.map((item) => {
                                        const OccasionIcon = item.icon;

                                        return (
                                            <Link
                                                key={item.title}
                                                href={item.href}
                                                onClick={closeMobileMenu}
                                                className="flex items-center gap-2 rounded-xl bg-[#f8f3ed] p-3"
                                            >
                                                <OccasionIcon size={17} className="text-[#95684d]" />
                                                <span className="text-[11px] font-medium text-[#51232d]">
                                                    {item.title}
                                                </span>
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="mx-5 mb-5 rounded-xl bg-[#51232d] p-4 text-white">
                                <div className="flex items-center gap-2">
                                    <Sparkles size={17} className="text-[#e6c99b]" />
                                    <span className="text-[12px] font-semibold">
                                        A thoughtful gift awaits
                                    </span>
                                </div>

                                <p className="mt-2 text-[10px] leading-5 text-white/65">
                                    Find something special for someone special.
                                </p>

                                <Link
                                    href="/gift-cards"
                                    onClick={closeMobileMenu}
                                    className="mt-3 inline-flex items-center gap-2 text-[10px] font-semibold text-[#e6c99b]"
                                >
                                    Explore Collection
                                    <ArrowUpRight size={13} />
                                </Link>
                            </div>
                        </div>

                        {activeSubmenu && renderMobileSubmenu()}
                    </div>

                    <div className="shrink-0 border-t border-[#eee5df] bg-[#fffdfa]">
                        {renderAccountContent(true)}
                    </div>
                </div>
            </div>

            <AuthModal
                isOpen={isAuthOpen}
                onClose={closeAuth}
                initialMode={authMode}
                onAuthSuccess={handleAuthSuccess}
            />
        </>
    );
}
