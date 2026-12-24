
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
    LayoutDashboard,
    ShoppingBag,
    Gift,
    Users,
    CreditCard,
    Tags,
    Settings,
    Headset,
    Menu,
    X,
    Search,
    Bell,
    ChevronDown,
    ChevronRight,
    LogOut,
    UserRound,
    ShieldCheck,
    ExternalLink,
    PanelLeftClose,
    PanelLeftOpen,
    CheckCircle,
    List,
    Wallet,
    RefreshCcw,
    Ticket,
    HelpCircle,
    UserCog,
    Palette,
    SlidersHorizontal,
    Check,
    AlertCircle,
    LoaderCircle,
    Image,
    Images
} from "lucide-react";

const API_URL = (() => {
    const url = (
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
    ).replace(/\/+$/, "");

    return url.endsWith("/api") ? url : `${url}/api`;
})();

const API_ORIGIN = API_URL.replace(/\/api$/, "");

const navigation = [
    {
        title: "OVERVIEW",
        items: [
            {
                label: "Dashboard",
                href: "/admin/dashboard",
                icon: LayoutDashboard
            }
        ]
    },
    {
        title: "MANAGEMENT",
        items: [
            {
                label: "Orders",
                icon: ShoppingBag,
                badge: "12",
                children: [
                    { label: "All Orders", href: "/admin/orders", icon: List }
                ]
            },
            {
                label: "Gift Cards",
                icon: Gift,
                children: [
                    { label: "All Gift Cards", href: "/admin/products", icon: List },
                    { label: "Coupons", href: "/admin/coupons", icon: Ticket }
                ]
            },
            {
                label: "Categories",
                icon: Tags,
                children: [
                    { label: "All Categories", href: "/admin/categories", icon: List }
                ]
            },
            {
                label: "Customers",
                icon: Users,
                children: [
                    { label: "All Customers", href: "/admin/customers", icon: List }
                ]
            },
            {
                label: "Payments",
                icon: CreditCard,
                children: [
                    { label: "Transactions", href: "/admin/payments", icon: Wallet },
                    { label: "Refunds", href: "/admin/payments/refunds", icon: RefreshCcw },
                    { label: "Payment Methods", href: "/admin/payments/methods", icon: CreditCard }
                ]
            }
        ]
    },
    {
        title: "PREFERENCES",
        items: [
            {
                label: "Settings",
                icon: Settings,
                children: [
                    { label: "General Settings", href: "/admin/settings", icon: SlidersHorizontal },
                    { label: "Website Colors", href: "/admin/settings/colors", icon: Palette, },
                    { label: "Banners", href: "/admin/settings/banners", icon: Image, },
                    { label: "Home Slider", href: "/admin/settings/home-sliders", icon: Images },
                    { label: "Gallery", href: "/admin/settings/gallery", icon: Images },


                ]
            },
            {
                label: "Support",
                icon: Headset,
                children: [
                    { label: "Support Tickets", href: "/admin/support", icon: Ticket },
                    { label: "FAQs", href: "/admin/support/faqs", icon: HelpCircle }
                ]
            }
        ]
    }
];

function LoadingScreen({ message = "Verifying admin access..." }) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8F5EF]">
            <div className="flex flex-col items-center gap-3">
                <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#E8DCCB] border-t-[#51232D]" />
                <p className="text-[11px] font-semibold text-[#806D68]">
                    {message}
                </p>
            </div>
        </div>
    );
}

function AdminLayoutContent({ children }) {
    const pathname = usePathname();
    const router = useRouter();

    const isLoginPage = pathname === "/admin/login";

    const [mobileOpen, setMobileOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [expandedMenu, setExpandedMenu] = useState("");
    const [flyoutMenu, setFlyoutMenu] = useState("");

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);
    const [adminUser, setAdminUser] = useState(null);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [toast, setToast] = useState(null);

    const [siteSettings, setSiteSettings] = useState({
        siteName: "Tranzift",
        logo: ""
    });

    const [logoError, setLogoError] = useState(false);

    const showToast = (type, message) => {
        setToast({
            type,
            message,
            id: Date.now()
        });
    };

    const getLogoUrl = (logo) => {
        if (!logo) return "";

        if (
            logo.startsWith("http://") ||
            logo.startsWith("https://") ||
            logo.startsWith("data:")
        ) {
            return logo;
        }

        return `${API_ORIGIN}/${logo.replace(/^\/+/, "")}`;
    };

    useEffect(() => {
        if (!toast) return;

        const timer = setTimeout(() => {
            setToast(null);
        }, 3500);

        return () => clearTimeout(timer);
    }, [toast]);

    const isActive = (href) => {
        if (href === "/admin/dashboard") {
            return pathname === href || pathname === "/admin";
        }

        return pathname === href || pathname.startsWith(`${href}/`);
    };

    const isChildActive = (item) => {
        return item.children?.some((child) => isActive(child.href)) || false;
    };

    useEffect(() => {
        if (isLoginPage) {
            const token = localStorage.getItem("tranzift_token");
            const userData = localStorage.getItem("tranzift_user");

            if (token && userData) {
                try {
                    const user = JSON.parse(userData);

                    if (user.role === "admin") {
                        setAdminUser(user);
                        setIsAuthenticated(true);
                        setIsCheckingAuth(false);
                        router.replace("/admin/dashboard");
                        return;
                    }
                } catch {
                    localStorage.removeItem("tranzift_token");
                    localStorage.removeItem("tranzift_user");
                }
            }

            setIsAuthenticated(false);
            setIsCheckingAuth(false);
            return;
        }

        setIsCheckingAuth(true);

        const token = localStorage.getItem("tranzift_token");
        const userData = localStorage.getItem("tranzift_user");

        if (!token || !userData) {
            localStorage.removeItem("tranzift_token");
            localStorage.removeItem("tranzift_user");
            setIsAuthenticated(false);
            setIsCheckingAuth(false);
            router.replace("/admin/login");
            return;
        }

        try {
            const user = JSON.parse(userData);

            if (user.role !== "admin") {
                localStorage.removeItem("tranzift_token");
                localStorage.removeItem("tranzift_user");
                setIsAuthenticated(false);
                setIsCheckingAuth(false);
                router.replace("/admin/login");
                return;
            }

            setAdminUser(user);
            setIsAuthenticated(true);
            setIsCheckingAuth(false);
        } catch {
            localStorage.removeItem("tranzift_token");
            localStorage.removeItem("tranzift_user");
            setIsAuthenticated(false);
            setIsCheckingAuth(false);
            router.replace("/admin/login");
        }
    }, [pathname, router, isLoginPage]);

    useEffect(() => {
        if (!isAuthenticated || isLoginPage) return;

        let isMounted = true;

        const fetchSiteSettings = async () => {
            try {
                const token = localStorage.getItem("tranzift_token");

                if (!token) return;

                const response = await fetch(`${API_URL}/site-settings`, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    cache: "no-store"
                });

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Failed to fetch site settings."
                    );
                }

                if (isMounted) {
                    setSiteSettings({
                        siteName: result.data?.siteName?.trim() || "Tranzift",
                        logo: result.data?.logo || ""
                    });

                    setLogoError(false);
                }
            } catch (error) {
                console.error("Site Settings Fetch Error:", error);
            }
        };

        fetchSiteSettings();

        return () => {
            isMounted = false;
        };
    }, [isAuthenticated, isLoginPage]);

    useEffect(() => {
        const activeParent = navigation
            .flatMap((section) => section.items)
            .find((item) => isChildActive(item));

        if (activeParent) {
            setExpandedMenu(activeParent.label);
        } else {
            setExpandedMenu("");
        }
    }, [pathname]);

    useEffect(() => {
        setMobileOpen(false);
        setProfileOpen(false);
        setNotificationsOpen(false);
        setFlyoutMenu("");
    }, [pathname]);

    const handleLogout = async () => {
        if (isLoggingOut) return;

        setIsLoggingOut(true);
        setProfileOpen(false);

        const token = localStorage.getItem("tranzift_token");
        let serverLogout = false;

        try {
            if (token) {
                const response = await fetch(`${API_URL}/auth/logout`, {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                });

                serverLogout = response.ok;
            }
        } catch (error) {
            console.error("Logout error:", error);
        }

        localStorage.removeItem("tranzift_token");
        localStorage.removeItem("tranzift_user");

        setIsAuthenticated(false);
        setAdminUser(null);
        setIsLoggingOut(false);

        if (serverLogout) {
            showToast("success", "You have been logged out successfully.");
        } else {
            showToast(
                "warning",
                "Signed out on this device. Server session could not be verified."
            );
        }

        setTimeout(() => {
            router.replace("/admin/login");
        }, 1400);
    };

    const toggleMenu = (label) => {
        if (collapsed && window.innerWidth >= 1024) {
            setFlyoutMenu((current) => current === label ? "" : label);
            return;
        }

        setExpandedMenu((current) => current === label ? "" : label);
    };

    const pageTitle = navigation
        .flatMap((section) => section.items)
        .flatMap((item) => [item, ...(item.children || [])])
        .find((item) => item.href && isActive(item.href))?.label || "Dashboard";

    if (isLoginPage) {
        return children;
    }

    if (isCheckingAuth || !isAuthenticated) {
        return <LoadingScreen />;
    }

    const SidebarContent = ({ mobile = false }) => (
        <div className="flex h-full flex-col">
            <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-5">
                <Link
                    href="/admin/dashboard"
                    onClick={() => {
                        setMobileOpen(false);
                        setFlyoutMenu("");
                    }}
                    className="flex min-w-0 items-center gap-3"
                >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DCC18F]/20 bg-[#B89559] text-white shadow-lg shadow-black/10">
                        {siteSettings.logo && !logoError ? (
                            <img
                                src={getLogoUrl(siteSettings.logo)}
                                alt={siteSettings.siteName || "Website Logo"}
                                className="h-full w-full object-contain p-1.5"
                                onError={() => setLogoError(true)}
                            />
                        ) : (
                            <Gift size={21} />
                        )}
                    </span>

                    {(!collapsed || mobile) && (
                        <span className="min-w-0">
                            <span className="block truncate text-[17px] font-extrabold tracking-wide text-white">
                                {siteSettings.siteName || "Tranzift"}
                                <span className="text-[#DCC18F]">.</span>
                            </span>
                            <span className="mt-0.5 block text-[8px] font-semibold uppercase tracking-[2px] text-[#D9C5BD]">
                                Admin workspace
                            </span>
                        </span>
                    )}
                </Link>

                {mobile && (
                    <button
                        type="button"
                        onClick={() => setMobileOpen(false)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-white/70 transition hover:bg-white/10 hover:text-white"
                    >
                        <X size={19} />
                    </button>
                )}
            </div>

            <div className="admin-sidebar flex-1 overflow-y-auto overflow-x-hidden px-3 py-5">
                {navigation.map((section) => (
                    <div key={section.title} className="mb-6">
                        {(!collapsed || mobile) && (
                            <p className="mb-2 px-3 text-[9px] font-bold tracking-[1.5px] text-[#C7AAA4]/70">
                                {section.title}
                            </p>
                        )}

                        <div className="space-y-1">
                            {section.items.map((item) => {
                                const Icon = item.icon;
                                const hasChildren = !!item.children?.length;
                                const active = item.href
                                    ? isActive(item.href)
                                    : isChildActive(item);

                                const isOpen = expandedMenu === item.label;
                                const isFlyoutOpen = flyoutMenu === item.label;

                                return (
                                    <div
                                        key={item.label}
                                        className="relative"
                                        onMouseEnter={() => {
                                            if (collapsed && !mobile && hasChildren) {
                                                setFlyoutMenu(item.label);
                                            }
                                        }}
                                        onMouseLeave={() => {
                                            if (collapsed && !mobile) {
                                                setFlyoutMenu("");
                                            }
                                        }}
                                    >
                                        {hasChildren ? (
                                            <button
                                                type="button"
                                                onClick={() => toggleMenu(item.label)}
                                                title={collapsed && !mobile ? item.label : ""}
                                                className={`group relative flex w-full items-center gap-3 rounded-[9px] px-3 py-[11px] text-left text-[11px] font-semibold transition-all ${active
                                                    ? "bg-[#B89559] text-white shadow-[0_5px_15px_rgba(0,0,0,0.12)]"
                                                    : "text-[#E4D5D0] hover:bg-white/[0.08] hover:text-white"
                                                    } ${collapsed && !mobile ? "justify-center px-2" : ""}`}
                                            >
                                                <Icon
                                                    size={17}
                                                    strokeWidth={active ? 2.2 : 1.8}
                                                    className={active ? "text-white" : "text-[#D8BFAF]"}
                                                />

                                                {(!collapsed || mobile) && (
                                                    <>
                                                        <span className="flex-1">{item.label}</span>

                                                        {item.badge && (
                                                            <span className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold ${active
                                                                ? "bg-white/20 text-white"
                                                                : "bg-white/10 text-[#E8D2A7]"
                                                                }`}>
                                                                {item.badge}
                                                            </span>
                                                        )}

                                                        <ChevronRight
                                                            size={14}
                                                            strokeWidth={2.2}
                                                            className={`shrink-0 transition-transform duration-200 ${isOpen
                                                                ? "rotate-90 text-[#F3DCA9]"
                                                                : "text-[#D8BFAF]"
                                                                }`}
                                                        />
                                                    </>
                                                )}

                                                {collapsed && !mobile && (
                                                    <ChevronRight
                                                        size={12}
                                                        className={`absolute -right-0.5 top-1/2 -translate-y-1/2 transition-transform ${isFlyoutOpen ? "rotate-90" : ""
                                                            }`}
                                                    />
                                                )}

                                                {active && (
                                                    <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-white/80" />
                                                )}
                                            </button>
                                        ) : (
                                            <Link
                                                href={item.href}
                                                onClick={() => {
                                                    setMobileOpen(false);
                                                    setFlyoutMenu("");
                                                }}
                                                title={collapsed && !mobile ? item.label : ""}
                                                className={`group relative flex items-center gap-3 rounded-[9px] px-3 py-[11px] text-[11px] font-semibold transition-all ${active
                                                    ? "bg-[#B89559] text-white shadow-[0_5px_15px_rgba(0,0,0,0.12)]"
                                                    : "text-[#E4D5D0] hover:bg-white/[0.08] hover:text-white"
                                                    } ${collapsed && !mobile ? "justify-center px-2" : ""}`}
                                            >
                                                <Icon
                                                    size={17}
                                                    strokeWidth={active ? 2.2 : 1.8}
                                                    className={active ? "text-white" : "text-[#D8BFAF]"}
                                                />

                                                {(!collapsed || mobile) && (
                                                    <span className="flex-1">{item.label}</span>
                                                )}

                                                {active && (
                                                    <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-white/80" />
                                                )}
                                            </Link>
                                        )}

                                        {hasChildren && (
                                            <div
                                                className={
                                                    collapsed && !mobile
                                                        ? `absolute left-full top-0 z-[80] ml-3 w-[220px] ${isFlyoutOpen ? "block" : "hidden"
                                                        }`
                                                        : `grid transition-all duration-300 ${isOpen
                                                            ? "grid-rows-[1fr] opacity-100"
                                                            : "grid-rows-[0fr] opacity-0"
                                                        }`
                                                }
                                            >
                                                <div className={`relative ${collapsed && !mobile
                                                    ? "overflow-hidden rounded-xl border border-[#DCC18F]/25 bg-gradient-to-br from-[#5D2B35] via-[#49202A] to-[#3D1A23] p-2.5 shadow-[0_18px_45px_rgba(0,0,0,0.35)]"
                                                    : "min-h-0 overflow-hidden"
                                                    }`}>
                                                    {collapsed && !mobile && (
                                                        <div className="pointer-events-none absolute right-0 top-0 h-24 w-24 rounded-full bg-[#B89559]/10 blur-2xl" />
                                                    )}

                                                    <div className="relative">
                                                        {collapsed && !mobile && (
                                                            <div className="mb-2.5 flex items-center gap-2 border-b border-white/10 px-2 pb-3">
                                                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B89559]/20 text-[#E8D2A7]">
                                                                    <Icon size={16} />
                                                                </span>

                                                                <div className="min-w-0 flex-1">
                                                                    <p className="text-[10px] font-extrabold text-white">
                                                                        {item.label}
                                                                    </p>
                                                                    <p className="mt-0.5 text-[8px] text-[#D9C5BD]">
                                                                        Manage {item.label.toLowerCase()}
                                                                    </p>
                                                                </div>

                                                                <ChevronRight size={13} className="text-[#DCC18F]" />
                                                            </div>
                                                        )}

                                                        <div className={`relative ${collapsed && !mobile
                                                            ? "space-y-1"
                                                            : "ml-[21px] space-y-1 border-l border-[#DCC18F]/25 py-1 pl-3"
                                                            }`}>
                                                            {item.children.map((child) => {
                                                                const ChildIcon = child.icon;
                                                                const childIsActive = isActive(child.href);

                                                                return (
                                                                    <div key={child.href} className="relative">
                                                                        {!collapsed && (
                                                                            <span
                                                                                className={`absolute -left-[17px] top-1/2 z-10 h-[7px] w-[7px] -translate-y-1/2 rounded-full border border-[#51232D] transition-all ${childIsActive
                                                                                    ? "bg-[#E8D2A7] shadow-[0_0_8px_rgba(232,210,167,0.8)]"
                                                                                    : "bg-[#B89559]"
                                                                                    }`}
                                                                            />
                                                                        )}

                                                                        <Link
                                                                            href={child.href}
                                                                            onClick={() => {
                                                                                setMobileOpen(false);
                                                                                setFlyoutMenu("");
                                                                            }}
                                                                            className={`group/sub relative flex items-center gap-2.5 rounded-lg px-2.5 py-[9px] text-[10px] transition-all duration-200 ${childIsActive
                                                                                ? "font-bold text-white"
                                                                                : "text-[#D9C5BD] hover:translate-x-0.5 hover:bg-white/[0.09] hover:text-white"
                                                                                }`}
                                                                        >
                                                                            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-all ${childIsActive
                                                                                ? "bg-white/20 text-white"
                                                                                : "bg-white/[0.06] text-[#DCC18F] group-hover/sub:bg-[#B89559]/20"
                                                                                }`}>
                                                                                <ChildIcon size={13} strokeWidth={2} />
                                                                            </span>

                                                                            <span className="min-w-0 flex-1">
                                                                                {child.label}
                                                                            </span>

                                                                            {childIsActive ? (
                                                                                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white/20">
                                                                                    <Check size={10} />
                                                                                </span>
                                                                            ) : (
                                                                                <ChevronRight
                                                                                    size={12}
                                                                                    className="shrink-0 text-white/25 transition-all group-hover/sub:translate-x-0.5 group-hover/sub:text-[#E8D2A7]"
                                                                                />
                                                                            )}
                                                                        </Link>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>

                                                        {collapsed && !mobile && (
                                                            <div className="mt-2 flex items-center justify-between border-t border-white/10 px-2 pt-2">
                                                                <span className="text-[8px] text-[#C7AAA4]">
                                                                    {siteSettings.siteName} Admin
                                                                </span>
                                                                <span className="h-1.5 w-1.5 rounded-full bg-[#B89559]" />
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            <div className="shrink-0 border-t border-white/10 p-3">
                <div className={`flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] p-3 ${collapsed && !mobile ? "justify-center px-1" : ""
                    }`}>
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCC18F] text-[#51232D]">
                        <ShieldCheck size={18} />
                    </div>

                    {(!collapsed || mobile) && (
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[10px] font-bold text-white">
                                Admin Workspace
                            </p>
                            <p className="mt-1 text-[9px] text-[#D9C5BD]">
                                Secure access enabled
                            </p>
                        </div>
                    )}
                </div>

                {(!collapsed || mobile) && (
                    <div className="mt-3 flex items-center justify-between px-2 text-[9px] text-[#C7AAA4]/70">
                        <span>{siteSettings.siteName} Admin</span>
                        <span>v1.0.0</span>
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#F7F5F1] text-[#302426]">
            <aside
                className={`fixed inset-y-0 left-0 z-40 hidden flex-col bg-[#51232D] transition-all duration-300 lg:flex ${collapsed ? "w-[82px]" : "w-[250px]"
                    }`}
            >
                <SidebarContent />
            </aside>

            {mobileOpen && (
                <div className="fixed inset-0 z-[60] lg:hidden">
                    <button
                        type="button"
                        aria-label="Close navigation"
                        onClick={() => setMobileOpen(false)}
                        className="absolute inset-0 bg-[#211316]/55 backdrop-blur-[2px]"
                    />

                    <aside className="absolute inset-y-0 left-0 flex w-[270px] max-w-[85vw] flex-col bg-[#51232D] shadow-2xl animate-in slide-in-from-left duration-200">
                        <SidebarContent mobile />
                    </aside>
                </div>
            )}

            <div className={`min-h-screen transition-all duration-300 ${collapsed ? "lg:pl-[82px]" : "lg:pl-[250px]"
                }`}>
                <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#EAE3DA] bg-white/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#EAE3DA] text-[#51232D] transition hover:bg-[#F8F5EF] lg:hidden"
                        >
                            <Menu size={19} />
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setCollapsed((current) => !current);
                                setFlyoutMenu("");
                            }}
                            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#EAE3DA] text-[#806D68] transition hover:bg-[#F8F5EF] hover:text-[#51232D] lg:flex"
                            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        >
                            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
                        </button>

                        <div className="min-w-0">
                            <div className="flex items-center gap-2 text-[9px] font-medium text-[#A18C82]">
                                <span>Admin</span>
                                <ChevronRight size={11} />
                                <span className="truncate font-bold text-[#946F3D]">
                                    {pageTitle}
                                </span>
                            </div>

                            <h1 className="mt-1 truncate text-[15px] font-extrabold text-[#51232D] sm:text-[17px]">
                                {pageTitle}
                            </h1>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                        <div className="hidden h-9 w-[210px] items-center gap-2 rounded-lg border border-[#EAE3DA] bg-[#FBFAF8] px-3 md:flex">
                            <Search size={15} className="text-[#A18C82]" />
                            <input
                                type="text"
                                placeholder="Search anything..."
                                className="w-full bg-transparent text-[10px] text-[#51232D] outline-none placeholder:text-[#A99B92]"
                            />
                            <span className="rounded border border-[#E8DED2] px-1.5 py-0.5 text-[8px] text-[#A18C82]">
                                /
                            </span>
                        </div>

                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => {
                                    setNotificationsOpen(!notificationsOpen);
                                    setProfileOpen(false);
                                }}
                                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAE3DA] text-[#806D68] transition hover:border-[#D9C5A8] hover:bg-[#FBF8F2] hover:text-[#51232D]"
                            >
                                <Bell size={17} />
                                <span className="absolute right-[7px] top-[7px] h-1.5 w-1.5 rounded-full border border-white bg-[#B89559]" />
                            </button>

                            {notificationsOpen && (
                                <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-[270px] overflow-hidden rounded-xl border border-[#EAE3DA] bg-white shadow-[0_15px_45px_rgba(43,25,25,0.13)]">
                                    <div className="flex items-center justify-between border-b border-[#F0EAE3] px-4 py-3">
                                        <p className="text-[11px] font-extrabold text-[#51232D]">
                                            Notifications
                                        </p>
                                        <span className="rounded-md bg-[#F8F2E8] px-2 py-1 text-[9px] font-bold text-[#946F3D]">
                                            Updates
                                        </span>
                                    </div>

                                    <div className="p-4">
                                        <div className="flex gap-2.5">
                                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F8F2E8] text-[#946F3D]">
                                                <ShoppingBag size={14} />
                                            </span>
                                            <div>
                                                <p className="text-[10px] font-bold text-[#51232D]">
                                                    Stay updated
                                                </p>
                                                <p className="mt-1 text-[9px] leading-5 text-[#8C7A72]">
                                                    Your latest orders and account updates will appear here.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => {
                                    setProfileOpen(!profileOpen);
                                    setNotificationsOpen(false);
                                }}
                                className="flex items-center gap-2 rounded-lg border border-[#EAE3DA] py-1.5 pl-1.5 pr-2 transition hover:bg-[#FBF8F2]"
                            >
                                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#51232D] text-[#E8D2A7]">
                                    <UserRound size={15} />
                                </span>

                                <span className="hidden text-left sm:block">
                                    <span className="block text-[10px] font-extrabold text-[#51232D]">
                                        {adminUser?.name || "Administrator"}
                                    </span>
                                    <span className="mt-0.5 block text-[8px] text-[#94847A]">
                                        Super Admin
                                    </span>
                                </span>

                                <ChevronDown size={13} className="hidden text-[#A18C82] sm:block" />
                            </button>

                            {profileOpen && (
                                <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-[190px] overflow-hidden rounded-xl border border-[#EAE3DA] bg-white p-1.5 shadow-[0_15px_45px_rgba(43,25,25,0.13)]">
                                    <Link
                                        href="/admin/settings/account"
                                        onClick={() => setProfileOpen(false)}
                                        className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[10px] font-semibold text-[#66534E] transition hover:bg-[#F8F5EF] hover:text-[#51232D]"
                                    >
                                        <Settings size={15} />
                                        Account Settings
                                    </Link>

                                    <Link
                                        href="/"
                                        target="_blank"
                                        className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[10px] font-semibold text-[#66534E] transition hover:bg-[#F8F5EF] hover:text-[#51232D]"
                                    >
                                        <ExternalLink size={15} />
                                        Visit Website
                                    </Link>

                                    <div className="my-1 border-t border-[#F0EAE3]" />

                                    <button
                                        type="button"
                                        disabled={isLoggingOut}
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[10px] font-bold text-[#B64B4B] transition hover:bg-[#FDF0F0] disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {isLoggingOut ? (
                                            <LoaderCircle size={15} className="animate-spin" />
                                        ) : (
                                            <LogOut size={15} />
                                        )}
                                        {isLoggingOut ? "Logging out..." : "Logout"}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
                    {children}
                </main>

                <footer className="border-t border-[#EAE3DA] bg-white px-5 py-4 sm:px-8">
                    <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
                        <p className="text-[9px] text-[#94847A]">
                            © {new Date().getFullYear()} {siteSettings.siteName}. All rights reserved.
                        </p>
                        <p className="text-[9px] text-[#94847A]">
                            Crafted for thoughtful gifting
                            <span className="ml-1 font-bold text-[#946F3D]">
                                with care.
                            </span>
                        </p>
                    </div>
                </footer>
            </div>

            {toast && (
                <div className="fixed right-4 top-4 z-[120] w-[calc(100%-32px)] max-w-[320px] animate-in slide-in-from-top-3 fade-in duration-300 sm:right-6 sm:top-6">
                    <div className="relative overflow-hidden rounded-[10px] border border-[#EEE8E1] bg-white shadow-[0_12px_40px_rgba(44,27,27,0.16)]">
                        <div className="flex items-center gap-3 p-3">
                            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${toast.type === "success"
                                ? "bg-[#EAF6EE] text-[#25834A]"
                                : "bg-[#FFF5E8] text-[#B87925]"
                                }`}>
                                {toast.type === "success" ? (
                                    <CheckCircle size={18} />
                                ) : (
                                    <AlertCircle size={18} />
                                )}
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="text-[11px] font-extrabold text-[#51232D]">
                                    {toast.type === "success" ? "Logout Successful" : "Session Notice"}
                                </p>
                                <p className="mt-1 text-[10px] leading-[16px] text-[#887A72]">
                                    {toast.message}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setToast(null)}
                                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#A99B92] transition hover:bg-[#F7F3EF] hover:text-[#51232D]"
                            >
                                <X size={14} />
                            </button>
                        </div>

                        <div className="h-[2px] w-full bg-[#F3EEE8]">
                            <div
                                key={toast.id}
                                className={`toast-progress h-full ${toast.type === "success"
                                    ? "bg-[#B89559]"
                                    : "bg-[#D69A4C]"
                                    }`}
                            />
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default function AdminLayoutClient({ children }) {
    return (
        <Suspense fallback={<LoadingScreen message="Loading admin panel..." />}>
            <AdminLayoutContent>
                {children}
            </AdminLayoutContent>
        </Suspense>
    );
}
