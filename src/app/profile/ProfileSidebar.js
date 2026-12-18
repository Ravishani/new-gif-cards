
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    Gift,
    UserRound,
    Award,
    Plus,
    Wallet,
    ShoppingBag,
    Settings,
    LogOut,
    CircleHelp,
    Loader2,
    ShieldCheck,
    LayoutDashboard,
    X
} from "lucide-react";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "").replace(/\/api$/i, "");

const API_URL = `${API_BASE}/api`;

const menuGroups = [
    {
        title: "Overview",
        items: [
            { label: "Dashboard", href: "/profile", icon: LayoutDashboard, exact: true }
        ]
    },
    {
        title: "Rewards",
        items: [
            { label: "My Rewards", href: "/profile/rewards", icon: Award }
        ]
    },
    {
        title: "My Cards",
        items: [
            { label: "My Gift Cards", href: "/profile/my-cards", icon: Gift },
            { label: "Add a New Card", href: "/profile/add-card", icon: Plus },
            { label: "Check Balance", href: "/profile/check-balance", icon: Wallet },
            { label: "Order History", href: "/profile/orders", icon: ShoppingBag }
        ]
    },
    {
        title: "Account",
        items: [
            { label: "My Profile", href: "/profile/account", icon: UserRound },
            { label: "Settings", href: "/profile/settings", icon: Settings },
            { label: "Help & Support", href: "/contact", icon: CircleHelp }
        ]
    }
];

export default function ProfileSidebar({ mobileOpen = false, onClose }) {
    const pathname = usePathname();
    const router = useRouter();

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [logoutLoading, setLogoutLoading] = useState(false);

    useEffect(() => {
        let mounted = true;

        const getProfile = async () => {
            try {
                const response = await fetch(`${API_URL}/auth/profile`, {
                    method: "GET",
                    credentials: "include",
                    headers: { Accept: "application/json" },
                    cache: "no-store"
                });

                if (response.status === 401 || response.status === 403) {
                    router.replace("/login");
                    return;
                }

                const result = await response.json();

                if (!response.ok || result?.status === false) {
                    throw new Error(result?.message || "Unable to load profile");
                }

                const customer =
                    result?.user ||
                    result?.data?.user ||
                    result?.profile ||
                    result?.data;

                if (!customer || typeof customer !== "object") {
                    router.replace("/login");
                    return;
                }

                const role = String(
                    customer.originalRole || customer.role || "user"
                ).toLowerCase();

                if (["admin", "super_admin", "administrator"].includes(role)) {
                    router.replace("/admin/dashboard");
                    return;
                }

                if (!["user", "customer"].includes(role)) {
                    router.replace("/login");
                    return;
                }

                if (mounted) setUser(customer);
            } catch (error) {
                console.error("Profile sidebar:", error);
            } finally {
                if (mounted) setLoading(false);
            }
        };

        getProfile();

        return () => {
            mounted = false;
        };
    }, [router]);

    useEffect(() => {
        onClose?.();
    }, [pathname]);

    const handleLogout = async () => {
        if (logoutLoading) return;

        setLogoutLoading(true);

        try {
            await fetch(`${API_URL}/auth/logout`, {
                method: "POST",
                credentials: "include",
                headers: { Accept: "application/json" }
            });
        } catch (error) {
            console.error("Logout error:", error);
        } finally {
            setUser(null);
            setLogoutLoading(false);
            router.replace("/");
        }
    };

    const name = user?.name || user?.full_name || "Customer";

    const initials = name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() || "CU";

    const isActive = (item) => {
        if (item.exact) return pathname === item.href;

        return pathname === item.href ||
            pathname.startsWith(`${item.href}/`);
    };

    return (
        <>
            <aside className="hidden h-screen w-[250px] shrink-0 flex-col border-r border-[#eae5d9] bg-[#fffdf7] px-5 py-6 lg:sticky lg:top-0 lg:flex">
                <SidebarContent
                    user={user}
                    loading={loading}
                    name={name}
                    initials={initials}
                    isActive={isActive}
                    onLogout={handleLogout}
                    logoutLoading={logoutLoading}
                />
            </aside>

            {mobileOpen && (
                <div className="fixed inset-0 z-[100] lg:hidden">
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute inset-0 bg-black/40"
                        aria-label="Close navigation"
                    />

                    <aside className="absolute left-0 top-0 flex h-[100dvh] w-[280px] max-w-[85vw] flex-col overflow-y-auto border-r border-[#eae5d9] bg-[#fffdf7] px-5 py-5 shadow-2xl">
                        <div className="mb-5 flex items-center justify-between">
                            <Link href="/" onClick={onClose} className="text-base font-extrabold tracking-tight text-[#51232d]">
                                TRANZIFT<span className="text-[#b89559]">.</span>
                            </Link>

                            <button
                                type="button"
                                onClick={onClose}
                                className="rounded-lg border border-[#eae5d9] p-2 text-[#51232d]"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <SidebarContent
                            user={user}
                            loading={loading}
                            name={name}
                            initials={initials}
                            isActive={isActive}
                            onLogout={handleLogout}
                            logoutLoading={logoutLoading}
                            onNavigate={onClose}
                        />
                    </aside>
                </div>
            )}
        </>
    );
}

function SidebarContent({
    user,
    loading,
    name,
    initials,
    isActive,
    onLogout,
    logoutLoading,
    onNavigate
}) {
    return (
        <>
            <div className="mb-7 border-b border-[#eee9dc] pb-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f1eadb] text-sm font-bold text-[#51232d]">
                    {loading ? (
                        <Loader2 size={17} className="animate-spin" />
                    ) : initials}
                </div>

                <p className="mt-3 truncate text-[12px] font-bold text-[#26352a]">
                    Hello, {loading ? "Customer" : name}
                </p>

                <p className="mt-1 truncate text-[10px] text-[#929087]">
                    {user?.email || "Customer account"}
                </p>

                <div className="mt-3 flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wider text-[#638365]">
                    <ShieldCheck size={12} />
                    Verified Customer
                </div>
            </div>


            <nav className="flex-1 min-h-0 space-y-5 overflow-y-auto overflow-x-hidden pb-5 pr-1 [scrollbar-width:thin] [scrollbar-color:#d6cbb8_transparent]">
                {menuGroups.map((group) => (
                    <div
                        key={group.title}
                        className="border-b border-[#eee9df] pb-4 last:border-0"
                    >
                        <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-[1.4px] text-[#a09a8d]">
                            {group.title}
                        </p>

                        <div className="space-y-1">
                            {group.items.map((item) => {
                                const Icon = item.icon;
                                const active = isActive(item);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={onNavigate}
                                        aria-current={active ? "page" : undefined}
                                        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-medium transition ${active
                                                ? "bg-[#edf3eb] text-[#356b4b]"
                                                : "text-[#77796f] hover:bg-[#f4f0e6] hover:text-[#51232d]"
                                            }`}
                                    >
                                        <Icon size={15} strokeWidth={1.8} />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}

                <button
                    type="button"
                    onClick={onLogout}
                    disabled={logoutLoading}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[11px] font-medium text-[#a64c45] transition hover:bg-[#fff0ed] disabled:opacity-50"
                >
                    {logoutLoading ? (
                        <Loader2 size={15} className="animate-spin" />
                    ) : (
                        <LogOut size={15} />
                    )}
                    {logoutLoading ? "Signing out..." : "Logout"}
                </button>
            </nav>


            <div className="border-t border-[#eee9df] pt-4 text-[10px] text-[#aaa397]">
                © 2026 Tranzift
            </div>
        </>
    );
}
