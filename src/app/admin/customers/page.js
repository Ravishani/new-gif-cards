
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";

import {
    Users,
    UserRound,
    UserCheck,
    UserX,
    ShieldCheck,
    RotateCcw,
    AlertCircle,
    X,
    Mail,
    Phone,
    CalendarDays,
} from "lucide-react";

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
        console.error("Token reading error:", error);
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
    if (Array.isArray(result?.data?.users)) return result.data.users;
    if (Array.isArray(result?.users)) return result.users;
    if (Array.isArray(result?.data?.data)) return result.data.data;

    return [];
}

function getUserId(user) {
    return user?._id || user?.id || "";
}

function formatDate(value, includeTime = false) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        ...(includeTime
            ? { hour: "2-digit", minute: "2-digit" }
            : {}),
    });
}

function isUserActive(user) {
    return user?.status === true ||
        user?.status === 1 ||
        user?.status === "1" ||
        user?.status === "active";
}

function StatusBadge({ active }) {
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

function RoleBadge({ role }) {
    const value = String(role || "user").toLowerCase();

    const isAdmin = value === "admin";

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize ${
                isAdmin
                    ? "border-[#DCC18F]/60 bg-[#F8F5EF] text-[#51232D]"
                    : "border-blue-100 bg-blue-50 text-blue-700"
            }`}
        >
            {isAdmin ? (
                <ShieldCheck size={11} />
            ) : (
                <UserRound size={11} />
            )}
            {value}
        </span>
    );
}

export default function UsersPage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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

    const fetchUsers = useCallback(async (showLoader = true) => {
        try {
            if (showLoader) {
                setLoading(true);
                setError("");
            }

            const response = await fetch(`${API_URL}/admin/users`, {
                method: "GET",
                headers: getAuthHeaders(),
                cache: "no-store",
            });

            const result = await readResponse(response);

            if (response.status === 401 || response.status === 403) {
                throw new Error(
                    "Your admin session is invalid or expired. Please login again."
                );
            }

            if (
                !response.ok ||
                result.success === false ||
                result.status === false
            ) {
                throw new Error(
                    result.message || "Unable to fetch users."
                );
            }

            setUsers(getRows(result));
            return true;
        } catch (err) {
            console.error("Fetch Users Error:", err);

            if (showLoader) {
                setUsers([]);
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
        fetchUsers();
    }, [fetchUsers]);

    const stats = useMemo(() => {
        const active = users.filter(isUserActive).length;

        const admins = users.filter(
            (user) => String(user.role || "").toLowerCase() === "admin"
        ).length;

        return {
            total: users.length,
            active,
            inactive: users.length - active,
            admins,
        };
    }, [users]);

    const tableData = useMemo(() => {
        return users.map((user, index) => ({
            ...user,
            _tableId: getUserId(user) || index,
            tableName: user?.name || "Unnamed User",
            tableEmail: user?.email || "—",
            tableMobile: user?.mobile || user?.phone || "—",
            tableRole: user?.role || "user",
            tableStatus: isUserActive(user),
            tableLastLogin: user?.lastLogin || user?.last_login,
            tableCreated: user?.createdAt || user?.created_at,
        }));
    }, [users]);

    const columns = useMemo(() => [
        {
            id: "name",
            accessorKey: "tableName",
            header: "USER",
            size: 200,
            cell: ({ row }) => {
                const user = row.original;

                const initials = String(user.tableName)
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((part) => part.charAt(0))
                    .join("")
                    .toUpperCase();

                return (
                    <div className="flex min-w-[160px] items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#DCC18F]/50 bg-[#F8F5EF] text-[11px] font-bold text-[#51232D]">
                            {initials || "U"}
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[#51232D]">
                                {user.tableName}
                            </p>
                            <p className="mt-0.5 text-[9px] text-slate-400">
                                ID: {String(getUserId(user) || "—").slice(-10)}
                            </p>
                        </div>
                    </div>
                );
            },
        },
        {
            id: "email",
            accessorKey: "tableEmail",
            header: "EMAIL ADDRESS",
            size: 220,
            cell: ({ getValue }) => (
                <span className="inline-flex min-w-[150px] items-center gap-2 text-[10px] text-slate-600">
                    <Mail size={12} className="shrink-0 text-slate-400" />
                    <span className="truncate">{getValue()}</span>
                </span>
            ),
        },
        {
            id: "mobile",
            accessorKey: "tableMobile",
            header: "MOBILE",
            size: 145,
            cell: ({ getValue }) => (
                <span className="inline-flex whitespace-nowrap items-center gap-2 text-[10px] text-slate-600">
                    <Phone size={12} className="text-slate-400" />
                    {getValue()}
                </span>
            ),
        },
        {
            id: "role",
            accessorKey: "tableRole",
            header: "ROLE",
            size: 110,
            cell: ({ getValue }) => (
                <RoleBadge role={getValue()} />
            ),
        },
        {
            id: "status",
            accessorKey: "tableStatus",
            header: "STATUS",
            size: 110,
            cell: ({ getValue }) => (
                <StatusBadge active={getValue()} />
            ),
        },
        {
            id: "lastLogin",
            accessorKey: "tableLastLogin",
            header: "LAST LOGIN",
            size: 155,
            cell: ({ getValue }) => (
                <span className="whitespace-nowrap text-[10px] text-slate-500">
                    {formatDate(getValue(), true)}
                </span>
            ),
        },
        {
            id: "created",
            accessorKey: "tableCreated",
            header: "JOINED DATE",
            size: 135,
            cell: ({ getValue }) => (
                <span className="inline-flex whitespace-nowrap items-center gap-1.5 text-[10px] text-slate-500">
                    <CalendarDays size={12} className="text-slate-400" />
                    {formatDate(getValue())}
                </span>
            ),
        },
    ], []);

    const exportColumns = useMemo(() => [
        { key: "tableName", label: "Name" },
        { key: "tableEmail", label: "Email" },
        { key: "tableMobile", label: "Mobile" },
        { key: "tableRole", label: "Role" },
        {
            key: "tableStatus",
            label: "Status",
            format: (value) => value ? "Active" : "Inactive",
        },
        {
            key: "tableLastLogin",
            label: "Last Login",
            format: (value) => formatDate(value, true),
        },
        {
            key: "tableCreated",
            label: "Created Date",
            format: (value) => formatDate(value),
        },
    ], []);

    const statCards = [
        {
            label: "Total Users",
            value: stats.total,
            icon: Users,
            color: "text-[#51232D]",
            background: "bg-[#F8F5EF]",
            border: "border-[#DCC18F]/50",
        },
        {
            label: "Active Users",
            value: stats.active,
            icon: UserCheck,
            color: "text-emerald-600",
            background: "bg-emerald-50",
            border: "border-emerald-100",
        },
        {
            label: "Inactive Users",
            value: stats.inactive,
            icon: UserX,
            color: "text-amber-600",
            background: "bg-amber-50",
            border: "border-amber-100",
        },
        {
            label: "Admin Accounts",
            value: stats.admins,
            icon: ShieldCheck,
            color: "text-blue-600",
            background: "bg-blue-50",
            border: "border-blue-100",
        },
    ];

    return (
        <div className="w-full min-w-0 space-y-4 sm:space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8F5EF] text-[#51232D]">
                        <Users size={19} />
                    </div>

                    <div className="min-w-0">
                        <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                            User Management
                        </h1>

                        <p className="mt-0.5 text-[11px] leading-5 text-slate-500 sm:text-xs">
                            View and manage registered users and account information.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => fetchUsers()}
                    disabled={loading}
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 transition hover:border-[#B89559] hover:bg-[#F8F5EF] hover:text-[#51232D] disabled:opacity-50 sm:w-auto"
                >
                    <RotateCcw
                        size={14}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh Users
                </button>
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
                    title="All Users"
                    description="Registered users and their account details."
                    columns={columns}
                    data={tableData}
                    loading={loading}
                    searchPlaceholder="Search name, email, mobile or role..."
                    emptyMessage="No users found."
                    pageSizeOptions={[10, 25, 50, 100]}
                    defaultPageSize={10}
                    exportFileName="tranzift-users"
                    exportColumns={exportColumns}
                    onRefresh={fetchUsers}
                />
            </div>
        </div>
    );
}
