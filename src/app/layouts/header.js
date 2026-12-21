
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
    Search, UserRound, Menu, X, ChevronDown, ChevronRight,
    ChevronLeft, Gift, Heart, Cake, PartyPopper, Gem,
    ArrowUpRight, ShieldCheck, Star, LogIn, UserPlus,
    LogOut, LoaderCircle, Package, Sparkles, Palette,
} from "lucide-react";

import CartDropdown from "../components/CartDropdown";
import AuthModal from "../components/AuthModal";

const API_BASE_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_BASE = API_BASE_URL.endsWith("/api")
    ? API_BASE_URL
    : `${API_BASE_URL}/api`;

const API_ORIGIN = API_BASE.replace(/\/api$/, "");

const getImageUrl = (path) => {
    if (!path || typeof path !== "string") return "";
    if (/^https?:\/\//i.test(path)) return path;

    return `${API_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
};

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
    item?.product_name || item?.name || item?.title ||
    item?.product?.name || "Gift Card";

const getProductImage = (item) =>
    item?.brand_logo || item?.image || item?.product_image ||
    item?.product?.brand_logo || item?.product?.image || "";

const getProductSlug = (item) =>
    item?.url || item?.slug || item?.sku || item?._id;

const getCategoryName = (item) =>
    item?.category_name || item?.name || item?.title ||
    item?.category || "Category";

const getCategorySlug = (item) =>
    item?.slug || item?.url || item?.category_slug || item?._id;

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
    const [siteLogo, setSiteLogo] = useState("");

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

    // Site logo
    useEffect(() => {
        let cancelled = false;

        const fetchSiteSettings = async () => {
            try {
                const response = await fetch(`${API_BASE}/site-settings`, {
                    headers: { Accept: "application/json" },
                    cache: "no-store",
                });

                const data = await response.json().catch(() => null);

                if (!response.ok || data?.success === false) {
                    throw new Error(data?.message || "Unable to load site settings");
                }

                const settings =
                    data?.data?.settings ||
                    data?.data?.siteSettings ||
                    data?.data ||
                    data?.settings ||
                    {};

                if (!cancelled) setSiteLogo(getImageUrl(settings.logo));
            } catch (error) {
                console.error("Header site settings error:", error);
                if (!cancelled) setSiteLogo("");
            }
        };

        fetchSiteSettings();

        return () => {
            cancelled = true;
        };
    }, []);

    // Products and categories
    useEffect(() => {
        let cancelled = false;

        const fetchProducts = async () => {
            try {
                setProductsLoading(true);

                const response = await fetch(`${API_BASE}/products`, {
                    headers: { Accept: "application/json" },
                    cache: "no-store",
                });

                const data = await response.json().catch(() => null);

                if (!response.ok) {
                    throw new Error(data?.message || "Unable to load products");
                }

                if (!cancelled) {
                    setProducts(getArray(data).filter((item) => getProductSlug(item)));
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
                    headers: { Accept: "application/json" },
                    cache: "no-store",
                });

                const data = await response.json().catch(() => null);

                if (!response.ok) {
                    throw new Error(data?.message || "Unable to load categories");
                }

                if (!cancelled) {
                    setCategories(getArray(data).filter((item) => getCategorySlug(item)));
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
        image: getImageUrl(getProductImage(item)),
        href: `/gift-cards/${encodeURIComponent(getProductSlug(item))}`,
    }));

    const categoryItems = categories.map((item) => ({
        title: getCategoryName(item),
        description:
            item?.description ||
            item?.short_description ||
            "Explore this category",
        image: getImageUrl(item?.image || item?.category_image || item?.icon || ""),
        href: `/categories/${encodeURIComponent(getCategorySlug(item))}`,
    }));

    const desktopMenus = {
        "Gift Cards": {
            eyebrow: "THE GIFT COLLECTION",
            heading: "A gift for every kind of joy.",
            description: "Explore thoughtful gift cards from brands they already love.",
            items: giftCardItems,
            loading: productsLoading,
            featuredTitle: "The perfect gift, every time.",
            featuredDescription: "Let them choose something they truly love.",
            featuredLink: "/gift-cards",
            featuredLabel: "Explore Gift Cards",
            icon: Gift,
            emptyText: "No gift cards available right now.",
        },
        Categories: {
            eyebrow: "EXPLORE BY CATEGORY",
            heading: "Find something meaningful.",
            description: "From little surprises to unforgettable celebrations.",
            items: categoryItems,
            loading: categoriesLoading,
            featuredTitle: "Make every moment special.",
            featuredDescription: "Discover thoughtful picks for every occasion.",
            featuredLink: "/categories",
            featuredLabel: "View All Categories",
            icon: Sparkles,
            emptyText: "No categories available right now.",
        },
    };

    // Customer authentication
    const normalizeCustomer = (user) => {
        if (!user) return null;

        const originalRole = user.originalRole || user.role;

        if (originalRole === "admin") return null;
        if (!["user", "customer"].includes(originalRole)) return null;

        return { ...user, role: "customer", originalRole };
    };

    const clearCustomerSession = () => setLoggedInUser(null);

    useEffect(() => {
        let cancelled = false;

        const verifySession = async () => {
            try {
                const response = await fetch(`${API_BASE}/auth/profile`, {
                    method: "GET",
                    credentials: "include",
                    headers: { Accept: "application/json" },
                    cache: "no-store",
                });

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

                if (!cancelled) {
                    setLoggedInUser(normalizeCustomer(profileUser));
                }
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

            if (!response.ok) console.error("Logout request failed.");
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

        setTimeout(() => searchInputRef.current?.focus(), 100);
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setSearchOpen(false);
            }

            if (accountRef.current && !accountRef.current.contains(event.target)) {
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

    // Theme-aware logo
    const LogoImage = ({ mobile = false }) => (
        <Link
            href="/"
            onClick={mobile ? closeMobileMenu : undefined}
            aria-label="Home"
            className={`flex shrink-0 items-center justify-center overflow-hidden ${
                mobile ? "h-[48px] max-w-[180px]" : "h-[52px] max-w-[210px] lg:h-[58px] lg:max-w-[225px]"
            }`}
        >
            {siteLogo ? (
                <img
                    src={siteLogo}
                    alt="Website Logo"
                    onError={() => setSiteLogo("")}
                    className="h-full w-full object-contain"
                />
            ) : (
                <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: "var(--primary)" }}
                >
                    <Gift size={22} strokeWidth={1.6} />
                </span>
            )}
        </Link>
    );

    // Dynamic menu item
    const renderMenuItem = (item, onClick) => (
        <Link
            key={item.href}
            href={item.href}
            onClick={onClick}
            className="group flex min-w-0 items-center gap-3 rounded-lg border border-transparent p-2.5 transition hover:border-[var(--border)] hover:bg-[var(--background)]"
        >
            <span
                className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg"
                style={{
                    backgroundColor: "var(--background)",
                    color: "var(--secondary)",
                }}
            >
                {item.image ? (
                    <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-contain p-1"
                        loading="lazy"
                    />
                ) : (
                    <Gift size={18} strokeWidth={1.6} />
                )}
            </span>

            <span className="min-w-0 flex-1">
                <span
                    className="block truncate text-[11px] font-semibold transition group-hover:opacity-75"
                    style={{ color: "var(--primary)" }}
                >
                    {item.title}
                </span>

                {item.description && (
                    <span
                        className="mt-1 block truncate text-[9px]"
                        style={{ color: "var(--muted)" }}
                    >
                        {item.description}
                    </span>
                )}
            </span>

            <ChevronRight
                size={14}
                style={{ color: "var(--secondary)" }}
                className="shrink-0 transition group-hover:translate-x-0.5"
            />
        </Link>
    );

    // Desktop mega menu
    const renderMegaMenu = (menuName) => {
        const menu = desktopMenus[menuName];
        if (!menu) return null;

        const FeaturedIcon = menu.icon;

        return (
            <div
                className="absolute left-1/2 top-full z-50 w-[850px] max-w-[calc(100vw-32px)] -translate-x-1/2 pt-3"
                onMouseEnter={() => setActiveDesktopMenu(menuName)}
            >
                <div
                    className="overflow-hidden rounded-xl border shadow-[0_18px_55px_rgba(50,25,25,0.14)] animate-in fade-in slide-in-from-top-2 duration-200"
                    style={{
                        backgroundColor: "var(--surface)",
                        borderColor: "var(--border)",
                    }}
                >
                    <div className="grid grid-cols-[240px_1fr]">
                        <div
                            className="relative flex flex-col justify-between overflow-hidden p-6"
                            style={{ backgroundColor: "var(--background)" }}
                        >
                            <div
                                className="absolute -right-12 -top-12 h-40 w-40 rounded-full border opacity-30"
                                style={{ borderColor: "var(--secondary)" }}
                            />

                            <div className="relative">
                                <div
                                    className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl shadow-sm"
                                    style={{
                                        backgroundColor: "var(--surface)",
                                        color: "var(--secondary)",
                                    }}
                                >
                                    <FeaturedIcon size={20} />
                                </div>

                                <span
                                    className="text-[9px] font-semibold tracking-[2px]"
                                    style={{ color: "var(--secondary)" }}
                                >
                                    {menu.eyebrow}
                                </span>

                                <h3
                                    className="mt-3 font-serif text-[24px] leading-[1.2]"
                                    style={{ color: "var(--primary)" }}
                                >
                                    {menu.heading}
                                </h3>

                                <p
                                    className="mt-3 text-[11px] leading-5"
                                    style={{ color: "var(--foreground)", opacity: 0.7 }}
                                >
                                    {menu.description}
                                </p>
                            </div>

                            <Link
                                href={menu.featuredLink}
                                onClick={() => setActiveDesktopMenu(null)}
                                className="group relative mt-7 block overflow-hidden rounded-lg p-4 text-white transition hover:opacity-90"
                                style={{ backgroundColor: "var(--primary)" }}
                            >
                                <span className="block text-[13px] font-medium">
                                    {menu.featuredTitle}
                                </span>

                                <span className="mt-1 block text-[10px] leading-4 text-white/70">
                                    {menu.featuredDescription}
                                </span>

                                <span
                                    className="mt-4 inline-flex items-center gap-2 text-[10px] font-semibold"
                                    style={{ color: "var(--accent)" }}
                                >
                                    {menu.featuredLabel}
                                    <ArrowUpRight size={13} />
                                </span>
                            </Link>
                        </div>

                        <div className="p-5">
                            <div className="mb-4 flex items-center justify-between">
                                <div>
                                    <p
                                        className="text-[13px] font-semibold"
                                        style={{ color: "var(--primary)" }}
                                    >
                                        {menuName === "Gift Cards" ? "All Gift Cards" : "Explore Categories"}
                                    </p>
                                    <p
                                        className="mt-1 text-[10px]"
                                        style={{ color: "var(--muted)" }}
                                    >
                                        {menuName === "Gift Cards"
                                            ? "Choose from our available gift cards"
                                            : "Find the perfect category for every moment"}
                                    </p>
                                </div>

                                <Link
                                    href={menu.featuredLink}
                                    onClick={() => setActiveDesktopMenu(null)}
                                    className="flex items-center gap-1 text-[10px] font-semibold hover:opacity-70"
                                    style={{ color: "var(--secondary)" }}
                                >
                                    View all <ChevronRight size={13} />
                                </Link>
                            </div>

                            {menu.loading ? (
                                <div
                                    className="flex min-h-[190px] items-center justify-center gap-2 text-[11px]"
                                    style={{ color: "var(--muted)" }}
                                >
                                    <LoaderCircle size={17} className="animate-spin" />
                                    Loading {menuName.toLowerCase()}...
                                </div>
                            ) : menu.items.length > 0 ? (
                                <div className="grid max-h-[330px] grid-cols-2 gap-x-3 gap-y-2 overflow-y-auto pr-1">
                                    {menu.items.map((item) =>
                                        renderMenuItem(item, () => setActiveDesktopMenu(null))
                                    )}
                                </div>
                            ) : (
                                <div className="flex min-h-[190px] flex-col items-center justify-center text-center">
                                    <Package size={25} style={{ color: "var(--secondary)" }} />
                                    <p
                                        className="mt-3 text-[11px] font-medium"
                                        style={{ color: "var(--foreground)" }}
                                    >
                                        {menu.emptyText}
                                    </p>
                                </div>
                            )}

                            <div
                                className="mt-4 flex items-center justify-between border-t pt-3"
                                style={{ borderColor: "var(--border)" }}
                            >
                                <div
                                    className="flex items-center gap-2 text-[10px]"
                                    style={{ color: "var(--muted)" }}
                                >
                                    <ShieldCheck size={14} style={{ color: "var(--secondary)" }} />
                                    Thoughtful gifting, always
                                </div>

                                <div
                                    className="flex items-center gap-1 text-[10px]"
                                    style={{ color: "var(--secondary)" }}
                                >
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

    // Mobile submenu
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
            <div
                className="absolute inset-0 z-20 flex flex-col"
                style={{ backgroundColor: "var(--surface)" }}
            >
                <div
                    className="flex h-[65px] shrink-0 items-center gap-3 border-b px-5"
                    style={{ borderColor: "var(--border)" }}
                >
                    <button
                        type="button"
                        onClick={() => setActiveSubmenu(null)}
                        className="flex h-9 w-9 items-center justify-center rounded-full"
                        style={{
                            backgroundColor: "var(--background)",
                            color: "var(--primary)",
                        }}
                    >
                        <ChevronLeft size={19} />
                    </button>

                    <div>
                        <p
                            className="text-[13px] font-semibold"
                            style={{ color: "var(--primary)" }}
                        >
                            {activeSubmenu}
                        </p>
                        <p className="text-[10px]" style={{ color: "var(--muted)" }}>
                            Explore our collection
                        </p>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto overscroll-contain p-4">
                    <p
                        className="mb-3 text-[10px] font-semibold uppercase tracking-[1.5px]"
                        style={{ color: "var(--secondary)" }}
                    >
                        Browse Collection
                    </p>

                    {loading ? (
                        <div
                            className="flex items-center justify-center gap-2 py-12 text-[11px]"
                            style={{ color: "var(--muted)" }}
                        >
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
                                        className="flex items-center gap-3 rounded-xl border p-3 transition hover:opacity-80"
                                        style={{
                                            borderColor: "var(--border)",
                                            backgroundColor: "var(--surface)",
                                        }}
                                    >
                                        <span
                                            className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg"
                                            style={{
                                                backgroundColor: "var(--background)",
                                                color: "var(--secondary)",
                                            }}
                                        >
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
                                            <span
                                                className="block text-[12px] font-semibold"
                                                style={{ color: "var(--primary)" }}
                                            >
                                                {item.title}
                                            </span>
                                            {item.description && (
                                                <span
                                                    className="mt-1 block truncate text-[10px]"
                                                    style={{ color: "var(--muted)" }}
                                                >
                                                    {item.description}
                                                </span>
                                            )}
                                        </span>

                                        <ChevronRight size={16} style={{ color: "var(--secondary)" }} />
                                    </Link>
                                );
                            })}
                        </div>
                    ) : (
                        <p
                            className="py-10 text-center text-[11px]"
                            style={{ color: "var(--muted)" }}
                        >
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
                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-[11px] font-medium transition hover:opacity-70"
                        style={{ color: "var(--foreground)" }}
                    >
                        <ItemIcon size={16} style={{ color: "var(--secondary)" }} />
                        {item.title}
                        {!mobile && (
                            <ChevronRight
                                size={14}
                                className="ml-auto"
                                style={{ color: "var(--secondary)" }}
                            />
                        )}
                    </Link>
                );
            })}
        </>
    );

    // Account dropdown and mobile account panel
    const renderAccountContent = (mobile = false) => {
        if (authChecking) {
            return (
                <div
                    className="flex items-center justify-center gap-2 py-4 text-[11px]"
                    style={{ color: "var(--muted)" }}
                >
                    <LoaderCircle size={15} className="animate-spin" />
                    Checking account...
                </div>
            );
        }

        if (loggedInUser) {
            return (
                <>
                    <div
                        className="px-4 py-4"
                        style={{ backgroundColor: "var(--background)" }}
                    >
                        <div className="flex items-center gap-3">
                            <div
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                                style={{
                                    backgroundColor: "var(--surface)",
                                    color: "var(--secondary)",
                                }}
                            >
                                <UserRound size={19} />
                            </div>

                            <div className="min-w-0">
                                <p
                                    className="truncate text-[12px] font-semibold"
                                    style={{ color: "var(--primary)" }}
                                >
                                    {loggedInUser.name || "Welcome"}
                                </p>
                                <p
                                    className="mt-1 truncate text-[10px]"
                                    style={{ color: "var(--muted)" }}
                                >
                                    {loggedInUser.email || "Customer account"}
                                </p>
                            </div>
                        </div>

                        <div
                            className="mt-3 flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[1px]"
                            style={{ color: "var(--secondary)" }}
                        >
                            <ShieldCheck size={13} />
                            Customer Account
                        </div>
                    </div>

                    <div className="p-2">{renderCustomerLinks(mobile)}</div>

                    <div
                        className="border-t p-3"
                        style={{ borderColor: "var(--border)" }}
                    >
                        <button
                            type="button"
                            onClick={handleLogout}
                            disabled={logoutLoading}
                            className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border text-[11px] font-semibold transition hover:opacity-75 disabled:opacity-50"
                            style={{
                                borderColor: "var(--border)",
                                color: "var(--primary)",
                            }}
                        >
                            {logoutLoading ? (
                                <LoaderCircle size={14} className="animate-spin" />
                            ) : (
                                <LogOut size={14} />
                            )}
                            {logoutLoading ? "Signing Out..." : "Logout"}
                        </button>
                    </div>
                </>
            );
        }

        return (
            <>
                <div
                    className="px-4 py-4"
                    style={{ backgroundColor: "var(--background)" }}
                >
                    <div className="flex items-center gap-3">
                        <div
                            className="flex h-10 w-10 items-center justify-center rounded-full"
                            style={{
                                backgroundColor: "var(--surface)",
                                color: "var(--secondary)",
                            }}
                        >
                            <UserRound size={19} />
                        </div>

                        <div>
                            <p
                                className="text-[12px] font-semibold"
                                style={{ color: "var(--primary)" }}
                            >
                                Welcome to Tranzift
                            </p>
                            <p className="mt-1 text-[10px]" style={{ color: "var(--muted)" }}>
                                Your gifting journey starts here
                            </p>
                        </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={() => openAuth("login")}
                            className="flex h-9 items-center justify-center gap-2 rounded-lg border text-[10px] font-semibold transition hover:opacity-75"
                            style={{
                                borderColor: "var(--primary)",
                                color: "var(--primary)",
                            }}
                        >
                            <LogIn size={14} />
                            Login
                        </button>

                        <button
                            type="button"
                            onClick={() => openAuth("register")}
                            className="flex h-9 items-center justify-center gap-1.5 rounded-lg text-[10px] font-semibold text-white transition hover:opacity-90"
                            style={{ backgroundColor: "var(--primary)" }}
                        >
                            <UserPlus size={14} />
                            Register
                        </button>
                    </div>
                </div>

                <div
                    className="border-t px-4 py-3"
                    style={{ borderColor: "var(--border)" }}
                >
                    <p
                        className="text-center text-[9px]"
                        style={{ color: "var(--muted)" }}
                    >
                        Thoughtful gifting, made simple.
                    </p>
                </div>
            </>
        );
    };

    return (
        <>
            {/* Announcement bar */}
            <div
                className="px-3 py-2 text-center text-[9px] font-medium tracking-[1.2px] text-white sm:text-[10px]"
                style={{ backgroundColor: "var(--primary)" }}
            >
                A LITTLE SOMETHING SPECIAL, FOR EVERYONE YOU LOVE
            </div>

            {/* Main header */}
            <header
                className="sticky top-0 z-40 border-b"
                style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                }}
                onMouseLeave={() => setActiveDesktopMenu(null)}
            >
                <div className="mx-auto flex h-[66px] max-w-[1440px] items-center justify-between px-3 sm:px-5 lg:h-[74px] lg:px-10">
                    <div className="flex shrink-0 items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="flex h-9 w-9 items-center justify-center lg:hidden"
                            style={{ color: "var(--primary)" }}
                            aria-label="Open menu"
                        >
                            <Menu size={22} strokeWidth={1.7} />
                        </button>

                        <LogoImage />
                    </div>

                    {/* Desktop navigation */}
                    <nav className="hidden h-full items-center gap-7 lg:flex xl:gap-9">
                        <Link
                            href="/"
                            onMouseEnter={() => setActiveDesktopMenu(null)}
                            className="text-[12px] font-medium transition hover:opacity-70"
                            style={{ color: "var(--foreground)" }}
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
                                    className="flex h-full items-center gap-1.5 border-b-2 text-[12px] font-medium transition"
                                    style={{
                                        borderColor:
                                            activeDesktopMenu === item
                                                ? "var(--secondary)"
                                                : "transparent",
                                        color:
                                            activeDesktopMenu === item
                                                ? "var(--primary)"
                                                : "var(--foreground)",
                                    }}
                                >
                                    {item}
                                    <ChevronDown
                                        size={13}
                                        className={`transition-transform ${
                                            activeDesktopMenu === item ? "rotate-180" : ""
                                        }`}
                                    />
                                </button>
                            </div>
                        ))}

                        {[
                            { title: "Occasions", href: "/occasions" },
                            { title: "Corporate", href: "/corporate" },
                            { title: "About Us", href: "/about" },
                        ].map((item) => (
                            <Link
                                key={item.title}
                                href={item.href}
                                onMouseEnter={() => setActiveDesktopMenu(null)}
                                className="text-[12px] font-medium transition hover:opacity-70"
                                style={{ color: "var(--foreground)" }}
                            >
                                {item.title}
                            </Link>
                        ))}
                    </nav>

                    {/* Header actions */}
                    <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                        <div
                            ref={searchRef}
                            className="relative hidden h-9 items-center rounded-full transition-all duration-300 lg:flex"
                            style={{
                                width: searchOpen ? "235px" : "38px",
                                border: searchOpen ? "1px solid var(--border)" : "1px solid transparent",
                                backgroundColor: searchOpen ? "var(--background)" : "transparent",
                            }}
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
                                className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center"
                                style={{ color: "var(--primary)" }}
                                aria-label="Search"
                            >
                                {searchOpen ? <X size={17} /> : <Search size={18} />}
                            </button>

                            <form
                                onSubmit={handleSearch}
                                className={`min-w-0 flex-1 overflow-hidden transition-all ${
                                    searchOpen ? "mr-3 opacity-100" : "mr-0 w-0 opacity-0"
                                }`}
                            >
                                <input
                                    ref={searchInputRef}
                                    type="search"
                                    value={searchValue}
                                    onChange={(e) => setSearchValue(e.target.value)}
                                    placeholder="Search gifts..."
                                    className="w-full border-0 bg-transparent p-0 text-[11px] outline-none focus:ring-0"
                                    style={{ color: "var(--foreground)" }}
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
                                className="flex h-9 items-center gap-2 rounded-full px-2 transition hover:opacity-75"
                                style={{
                                    backgroundColor: accountOpen ? "var(--background)" : "transparent",
                                    color: "var(--primary)",
                                }}
                            >
                                <UserRound size={19} strokeWidth={1.7} />
                                {loggedInUser && (
                                    <span className="max-w-[100px] truncate text-[10px] font-semibold">
                                        {loggedInUser.name?.split(" ")[0] || "Account"}
                                    </span>
                                )}
                            </button>

                            {accountOpen && (
                                <div
                                    className="absolute right-0 top-[calc(100%+12px)] z-[70] w-[265px] overflow-hidden rounded-xl border shadow-[0_18px_55px_rgba(50,25,25,0.15)] animate-in fade-in slide-in-from-top-2 duration-200"
                                    style={{
                                        backgroundColor: "var(--surface)",
                                        borderColor: "var(--border)",
                                    }}
                                >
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

                {/* Mobile search */}
                <div
                    className="border-t px-3 py-2.5 lg:hidden"
                    style={{ borderColor: "var(--border)" }}
                >
                    <form
                        onSubmit={handleSearch}
                        className="flex h-10 items-center gap-3 rounded-lg border px-3"
                        style={{
                            borderColor: "var(--border)",
                            backgroundColor: "var(--background)",
                        }}
                    >
                        <Search size={17} style={{ color: "var(--secondary)" }} />

                        <input
                            type="search"
                            value={searchValue}
                            onChange={(e) => setSearchValue(e.target.value)}
                            placeholder="Search gift cards, brands & occasions..."
                            className="w-full border-0 bg-transparent p-0 text-[11px] outline-none focus:ring-0"
                            style={{ color: "var(--foreground)" }}
                        />

                        <button
                            type="submit"
                            className="shrink-0 text-[10px] font-semibold"
                            style={{ color: "var(--primary)" }}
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

            {/* Mobile drawer */}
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
                    className={`absolute bottom-0 left-0 top-0 flex w-[85%] max-w-[370px] flex-col overflow-hidden shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        mobileOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
                    style={{ backgroundColor: "var(--surface)" }}
                >
                    <div
                        className="flex h-[66px] shrink-0 items-center justify-between border-b px-4"
                        style={{ borderColor: "var(--border)" }}
                    >
                        <LogoImage mobile />

                        <button
                            type="button"
                            onClick={closeMobileMenu}
                            className="flex h-9 w-9 items-center justify-center rounded-full"
                            style={{
                                backgroundColor: "var(--background)",
                                color: "var(--primary)",
                            }}
                            aria-label="Close menu"
                        >
                            <X size={19} />
                        </button>
                    </div>

                    <div className="relative flex-1 overflow-hidden">
                        <div
                            className={`absolute inset-0 flex flex-col overflow-y-auto overscroll-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                activeSubmenu ? "translate-x-full" : "translate-x-0"
                            }`}
                        >
                            <div className="p-4">
                                <p
                                    className="mb-3 text-[10px] font-semibold uppercase tracking-[1.5px]"
                                    style={{ color: "var(--secondary)" }}
                                >
                                    Main Menu
                                </p>

                                <div className="space-y-1">
                                    <Link
                                        href="/"
                                        onClick={closeMobileMenu}
                                        className="flex h-11 items-center justify-between border-b text-[12px] font-medium"
                                        style={{
                                            color: "var(--primary)",
                                            borderColor: "var(--border)",
                                        }}
                                    >
                                        Home
                                    </Link>

                                    {["Gift Cards", "Categories", "Occasions"].map((item) => (
                                        <button
                                            key={item}
                                            type="button"
                                            onClick={() => setActiveSubmenu(item)}
                                            className="flex h-11 w-full items-center justify-between border-b text-left text-[12px] font-medium"
                                            style={{
                                                color: "var(--primary)",
                                                borderColor: "var(--border)",
                                            }}
                                        >
                                            {item}
                                            <ChevronRight size={16} style={{ color: "var(--secondary)" }} />
                                        </button>
                                    ))}

                                    {[
                                        { title: "Corporate Gifts", href: "/corporate" },
                                        { title: "About Us", href: "/about" },
                                    ].map((item) => (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={closeMobileMenu}
                                            className="flex h-11 items-center justify-between border-b text-[12px] font-medium"
                                            style={{
                                                color: "var(--primary)",
                                                borderColor: "var(--border)",
                                            }}
                                        >
                                            {item.title}
                                            <ChevronRight size={16} style={{ color: "var(--secondary)" }} />
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            <div className="px-4 pb-4">
                                <div className="mb-3 flex items-center justify-between">
                                    <p
                                        className="text-[10px] font-semibold uppercase tracking-[1.5px]"
                                        style={{ color: "var(--secondary)" }}
                                    >
                                        Shop by Occasion
                                    </p>
                                    <Link
                                        href="/occasions"
                                        onClick={closeMobileMenu}
                                        className="text-[10px] font-semibold"
                                        style={{ color: "var(--primary)" }}
                                    >
                                        View all
                                    </Link>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    {occasions.map((item) => {
                                        const OccasionIcon = item.icon;

                                        return (
                                            <Link
                                                key={item.title}
                                                href={item.href}
                                                onClick={closeMobileMenu}
                                                className="flex items-center gap-2 rounded-lg p-3"
                                                style={{ backgroundColor: "var(--background)" }}
                                            >
                                                <OccasionIcon
                                                    size={16}
                                                    style={{ color: "var(--secondary)" }}
                                                />
                                                <span
                                                    className="text-[10px] font-medium"
                                                    style={{ color: "var(--primary)" }}
                                                >
                                                    {item.title}
                                                </span>
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>

                            <div
                                className="mx-4 mb-4 rounded-xl p-4 text-white"
                                style={{ backgroundColor: "var(--primary)" }}
                            >
                                <div className="flex items-center gap-2">
                                    <Sparkles size={16} style={{ color: "var(--accent)" }} />
                                    <span className="text-[11px] font-semibold">
                                        A thoughtful gift awaits
                                    </span>
                                </div>

                                <p className="mt-2 text-[10px] leading-5 text-white/70">
                                    Find something special for someone special.
                                </p>

                                <Link
                                    href="/gift-cards"
                                    onClick={closeMobileMenu}
                                    className="mt-3 inline-flex items-center gap-2 text-[10px] font-semibold"
                                    style={{ color: "var(--accent)" }}
                                >
                                    Explore Collection
                                    <ArrowUpRight size={13} />
                                </Link>
                            </div>
                        </div>

                        {activeSubmenu && renderMobileSubmenu()}
                    </div>

                    <div
                        className="shrink-0 border-t"
                        style={{
                            borderColor: "var(--border)",
                            backgroundColor: "var(--surface)",
                        }}
                    >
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
