
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import {
    IndianRupee,
    ShoppingBag,
    Users,
    Gift,
    ArrowUpRight,
    ArrowDownRight,
    MoreHorizontal,
    TrendingUp,
    Clock3,
    CheckCircle2,
    CircleAlert,
    Eye,
    Plus,
    Download,
    CalendarDays,
    ChevronRight,
    Wallet,
    PackageCheck
} from "lucide-react";

const stats = [
    {
        title: "Total Revenue",
        value: "₹2,84,500",
        change: "+12.8%",
        positive: true,
        detail: "Compared to last month",
        icon: IndianRupee
    },
    {
        title: "Total Orders",
        value: "1,248",
        change: "+8.2%",
        positive: true,
        detail: "Compared to last month",
        icon: ShoppingBag
    },
    {
        title: "Total Customers",
        value: "856",
        change: "+5.4%",
        positive: true,
        detail: "Compared to last month",
        icon: Users
    },
    {
        title: "Gift Cards Sold",
        value: "2,460",
        change: "-2.1%",
        positive: false,
        detail: "Compared to last month",
        icon: Gift
    }
];

const orders = [
    {
        id: "#TZF-10245",
        customer: "Aarav Sharma",
        email: "aarav@gmail.com",
        product: "Amazon Gift Card",
        amount: "₹2,000",
        date: "30 Nov, 2026",
        status: "Completed",
        initials: "AS"
    },
    {
        id: "#TZF-10244",
        customer: "Priya Mehta",
        email: "priya@gmail.com",
        product: "Flipkart Gift Card",
        amount: "₹1,500",
        date: "30 Nov, 2026",
        status: "Pending",
        initials: "PM"
    },
    {
        id: "#TZF-10243",
        customer: "Rohan Verma",
        email: "rohan@gmail.com",
        product: "Myntra Gift Card",
        amount: "₹3,000",
        date: "29 Nov, 2026",
        status: "Completed",
        initials: "RV"
    },
    {
        id: "#TZF-10242",
        customer: "Ananya Singh",
        email: "ananya@gmail.com",
        product: "Croma Gift Card",
        amount: "₹5,000",
        date: "29 Nov, 2026",
        status: "Failed",
        initials: "AS"
    },
    {
        id: "#TZF-10241",
        customer: "Kabir Malhotra",
        email: "kabir@gmail.com",
        product: "Amazon Gift Card",
        amount: "₹1,000",
        date: "28 Nov, 2026",
        status: "Completed",
        initials: "KM"
    }
];

const chartData = [
    { day: "Mon", value: 45 },
    { day: "Tue", value: 68 },
    { day: "Wed", value: 52 },
    { day: "Thu", value: 82 },
    { day: "Fri", value: 62 },
    { day: "Sat", value: 95 },
    { day: "Sun", value: 73 }
];

const activities = [
    {
        title: "New order received",
        description: "Order #TZF-10245 was placed successfully.",
        time: "10 minutes ago",
        icon: ShoppingBag,
        color: "bg-[#F2EBDF] text-[#946F3D]"
    },
    {
        title: "Payment completed",
        description: "Payment of ₹2,000 was received.",
        time: "35 minutes ago",
        icon: CheckCircle2,
        color: "bg-[#EAF4EC] text-[#398451]"
    },
    {
        title: "New customer registered",
        description: "A new customer joined Tranzift.",
        time: "1 hour ago",
        icon: Users,
        color: "bg-[#F0ECF8] text-[#7653A6]"
    },
    {
        title: "Order needs attention",
        description: "Order #TZF-10242 payment failed.",
        time: "2 hours ago",
        icon: CircleAlert,
        color: "bg-[#FCEEEE] text-[#C65353]"
    }
];

export default function AdminDashboard() {
    const [activePeriod, setActivePeriod] = useState("7 Days");
    const [search, setSearch] = useState("");

    const filteredOrders = useMemo(() => {
        const query = search.toLowerCase().trim();

        if (!query) return orders;

        return orders.filter((order) =>
            [
                order.id,
                order.customer,
                order.email,
                order.product,
                order.status
            ].some((value) => value.toLowerCase().includes(query))
        );
    }, [search]);

    return (
        <div className="space-y-6">

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[1.5px] text-[#946F3D]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#B89559]" />
                        Overview
                    </div>

                    <h2 className="mt-2 text-[22px] font-extrabold tracking-tight text-[#51232D] sm:text-[25px]">
                        Dashboard Overview
                    </h2>

                    <p className="mt-1 text-[11px] text-[#8C7A72]">
                        Welcome back! Here's what's happening with your store.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        className="flex h-9 items-center gap-2 rounded-lg border border-[#E8DED2] bg-white px-3 text-[10px] font-semibold text-[#6E5B55] transition hover:border-[#B89559] hover:text-[#51232D]"
                    >
                        <CalendarDays size={14} />
                        November 2026
                    </button>

                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="flex h-9 items-center gap-2 rounded-lg bg-[#51232D] px-3.5 text-[10px] font-bold text-white shadow-sm transition hover:bg-[#6B3440]"
                    >
                        <Download size={14} />
                        Export Report
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.title}
                            className="group rounded-xl border border-[#EAE3DA] bg-white p-4 transition duration-300 hover:-translate-y-1 hover:border-[#D8C5A9] hover:shadow-[0_12px_30px_rgba(43,25,25,0.06)] sm:p-5"
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-[10px] font-semibold text-[#8C7A72]">
                                        {item.title}
                                    </p>

                                    <h3 className="mt-2 text-[23px] font-extrabold tracking-tight text-[#51232D]">
                                        {item.value}
                                    </h3>
                                </div>

                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F1E8] text-[#946F3D] transition group-hover:bg-[#51232D] group-hover:text-white">
                                    <Icon size={19} />
                                </span>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center gap-1.5">
                                <span className={`flex items-center gap-0.5 rounded-md px-1.5 py-1 text-[9px] font-bold ${
                                    item.positive
                                        ? "bg-[#EAF4EC] text-[#398451]"
                                        : "bg-[#FCEEEE] text-[#C65353]"
                                }`}>
                                    {item.positive ? (
                                        <ArrowUpRight size={12} />
                                    ) : (
                                        <ArrowDownRight size={12} />
                                    )}
                                    {item.change}
                                </span>

                                <span className="text-[9px] text-[#A18C82]">
                                    {item.detail}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">

                <section className="overflow-hidden rounded-xl border border-[#EAE3DA] bg-white p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h3 className="text-[13px] font-extrabold text-[#51232D]">
                                Revenue Overview
                            </h3>
                            <p className="mt-1 text-[9px] text-[#94847A]">
                                Your store's revenue performance
                            </p>
                        </div>

                        <select
                            value={activePeriod}
                            onChange={(e) => setActivePeriod(e.target.value)}
                            className="h-8 rounded-lg border border-[#EAE3DA] bg-[#FBFAF8] px-2.5 text-[9px] font-semibold text-[#66534E] outline-none focus:border-[#B89559]"
                        >
                            <option>7 Days</option>
                            <option>30 Days</option>
                            <option>90 Days</option>
                        </select>
                    </div>

                    <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <p className="text-[9px] font-medium text-[#94847A]">
                                Total Revenue
                            </p>
                            <h2 className="mt-1 text-[26px] font-extrabold tracking-tight text-[#51232D]">
                                ₹84,250
                            </h2>
                        </div>

                        <span className="flex items-center gap-1 rounded-md bg-[#EAF4EC] px-2 py-1 text-[9px] font-bold text-[#398451]">
                            <TrendingUp size={12} />
                            12.8% Growth
                        </span>
                    </div>

                    <div className="mt-6 flex h-[190px] items-end justify-between gap-3 border-b border-[#F0EAE3] pb-2">
                        {chartData.map((item) => (
                            <div
                                key={item.day}
                                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                            >
                                <div className="flex h-full w-full items-end justify-center">
                                    <div
                                        title={`${item.value}%`}
                                        className="w-full max-w-[34px] rounded-t-[6px] bg-gradient-to-t from-[#51232D] to-[#B89559] transition-all duration-300 hover:opacity-75"
                                        style={{ height: `${item.value}%` }}
                                    />
                                </div>

                                <span className="text-[9px] font-medium text-[#94847A]">
                                    {item.day}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-sm bg-[#946F3D]" />
                            <span className="text-[9px] text-[#94847A]">
                                Revenue
                            </span>
                        </div>

                        <p className="text-[9px] text-[#A18C82]">
                            Sample analytics data
                        </p>
                    </div>
                </section>

                <section className="rounded-xl border border-[#EAE3DA] bg-white p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-[13px] font-extrabold text-[#51232D]">
                                Order Summary
                            </h3>
                            <p className="mt-1 text-[9px] text-[#94847A]">
                                Current order status
                            </p>
                        </div>

                        <Link
                            href="/admin/orders"
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F8F5EF] text-[#946F3D] transition hover:bg-[#51232D] hover:text-white"
                        >
                            <ChevronRight size={16} />
                        </Link>
                    </div>

                    <div className="mt-6 flex items-center justify-center">
                        <div className="relative flex h-[165px] w-[165px] items-center justify-center rounded-full bg-[conic-gradient(#398451_0deg_235deg,#B89559_235deg_310deg,#C65353_310deg_360deg)]">
                            <div className="flex h-[125px] w-[125px] flex-col items-center justify-center rounded-full bg-white">
                                <span className="text-[27px] font-extrabold text-[#51232D]">
                                    1,248
                                </span>
                                <span className="mt-0.5 text-[9px] text-[#94847A]">
                                    Total Orders
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 space-y-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#398451]" />
                                <span className="text-[10px] text-[#806D68]">
                                    Completed
                                </span>
                            </div>
                            <span className="text-[10px] font-bold text-[#51232D]">
                                820
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#B89559]" />
                                <span className="text-[10px] text-[#806D68]">
                                    Pending
                                </span>
                            </div>
                            <span className="text-[10px] font-bold text-[#51232D]">
                                310
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#C65353]" />
                                <span className="text-[10px] text-[#806D68]">
                                    Failed
                                </span>
                            </div>
                            <span className="text-[10px] font-bold text-[#51232D]">
                                118
                            </span>
                        </div>
                    </div>
                </section>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">

                <section className="overflow-hidden rounded-xl border border-[#EAE3DA] bg-white">
                    <div className="flex flex-col justify-between gap-3 border-b border-[#F0EAE3] p-4 sm:flex-row sm:items-center sm:px-5">
                        <div>
                            <h3 className="text-[13px] font-extrabold text-[#51232D]">
                                Recent Orders
                            </h3>
                            <p className="mt-1 text-[9px] text-[#94847A]">
                                Latest transactions from your store
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search orders..."
                                className="h-8 min-w-0 flex-1 rounded-lg border border-[#EAE3DA] bg-[#FBFAF8] px-3 text-[9px] outline-none transition placeholder:text-[#A99B92] focus:border-[#B89559] sm:w-[150px] sm:flex-none"
                            />

                            <Link
                                href="/admin/orders"
                                className="flex h-8 items-center gap-1 rounded-lg bg-[#F8F2E8] px-3 text-[9px] font-bold text-[#946F3D] transition hover:bg-[#51232D] hover:text-white"
                            >
                                View All
                                <ChevronRight size={12} />
                            </Link>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[690px] text-left">
                            <thead>
                                <tr className="bg-[#FBFAF8]">
                                    <th className="px-5 py-3 text-[9px] font-bold uppercase tracking-wider text-[#9A8880]">
                                        Order
                                    </th>
                                    <th className="px-4 py-3 text-[9px] font-bold uppercase tracking-wider text-[#9A8880]">
                                        Customer
                                    </th>
                                    <th className="px-4 py-3 text-[9px] font-bold uppercase tracking-wider text-[#9A8880]">
                                        Product
                                    </th>
                                    <th className="px-4 py-3 text-[9px] font-bold uppercase tracking-wider text-[#9A8880]">
                                        Amount
                                    </th>
                                    <th className="px-4 py-3 text-[9px] font-bold uppercase tracking-wider text-[#9A8880]">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 text-[9px] font-bold uppercase tracking-wider text-[#9A8880]">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#F2EDE7]">
                                {filteredOrders.map((order) => (
                                    <tr
                                        key={order.id}
                                        className="transition hover:bg-[#FDFBF8]"
                                    >
                                        <td className="px-5 py-3.5">
                                            <span className="text-[10px] font-extrabold text-[#51232D]">
                                                {order.id}
                                            </span>
                                            <p className="mt-1 text-[8px] text-[#A18C82]">
                                                {order.date}
                                            </p>
                                        </td>

                                        <td className="px-4 py-3.5">
                                            <div className="flex items-center gap-2">
                                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F2EBDF] text-[9px] font-bold text-[#946F3D]">
                                                    {order.initials}
                                                </span>
                                                <div>
                                                    <p className="text-[10px] font-bold text-[#55413D]">
                                                        {order.customer}
                                                    </p>
                                                    <p className="mt-0.5 text-[8px] text-[#A18C82]">
                                                        {order.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-4 py-3.5">
                                            <span className="text-[9px] font-medium text-[#806D68]">
                                                {order.product}
                                            </span>
                                        </td>

                                        <td className="px-4 py-3.5">
                                            <span className="text-[10px] font-extrabold text-[#51232D]">
                                                {order.amount}
                                            </span>
                                        </td>

                                        <td className="px-4 py-3.5">
                                            <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[8px] font-bold ${
                                                order.status === "Completed"
                                                    ? "bg-[#EAF4EC] text-[#398451]"
                                                    : order.status === "Pending"
                                                        ? "bg-[#F9F1E3] text-[#A47732]"
                                                        : "bg-[#FCEEEE] text-[#C65353]"
                                            }`}>
                                                <span className="h-1 w-1 rounded-full bg-current" />
                                                {order.status}
                                            </span>
                                        </td>

                                        <td className="px-4 py-3.5">
                                            <Link
                                                href="/admin/orders"
                                                title="View orders"
                                                className="flex h-7 w-7 items-center justify-center rounded-md text-[#946F3D] transition hover:bg-[#F8F2E8] hover:text-[#51232D]"
                                            >
                                                <Eye size={14} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}

                                {filteredOrders.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-5 py-10 text-center text-[10px] text-[#94847A]"
                                        >
                                            No matching orders found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="border-t border-[#F0EAE3] px-5 py-3">
                        <p className="text-[9px] text-[#A18C82]">
                            Showing {filteredOrders.length} of {orders.length} sample orders
                        </p>
                    </div>
                </section>

                <section className="rounded-xl border border-[#EAE3DA] bg-white p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-[13px] font-extrabold text-[#51232D]">
                                Recent Activity
                            </h3>
                            <p className="mt-1 text-[9px] text-[#94847A]">
                                Latest store updates
                            </p>
                        </div>

                        <button
                            type="button"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A18C82] transition hover:bg-[#F8F5EF] hover:text-[#51232D]"
                            title="More activity"
                        >
                            <MoreHorizontal size={18} />
                        </button>
                    </div>

                    <div className="mt-5 space-y-5">
                        {activities.map((activity, index) => {
                            const Icon = activity.icon;

                            return (
                                <div key={activity.title} className="relative flex gap-3">
                                    {index !== activities.length - 1 && (
                                        <span className="absolute bottom-[-18px] left-[15px] top-9 w-px bg-[#EEE7DE]" />
                                    )}

                                    <span className={`relative z-10 flex h-[31px] w-[31px] shrink-0 items-center justify-center rounded-lg ${activity.color}`}>
                                        <Icon size={15} />
                                    </span>

                                    <div className="min-w-0 flex-1">
                                        <p className="text-[10px] font-bold text-[#55413D]">
                                            {activity.title}
                                        </p>

                                        <p className="mt-1 text-[9px] leading-[1.6] text-[#94847A]">
                                            {activity.description}
                                        </p>

                                        <p className="mt-1.5 flex items-center gap-1 text-[8px] text-[#B1A29A]">
                                            <Clock3 size={10} />
                                            {activity.time}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>

            <section className="relative overflow-hidden rounded-xl bg-[#51232D] p-5 sm:p-6">
                <div className="pointer-events-none absolute -right-10 -top-24 h-64 w-64 rounded-full border border-[#DCC18F]/20 shadow-[0_0_0_35px_rgba(220,193,143,0.04),0_0_0_70px_rgba(220,193,143,0.025)]" />

                <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3.5">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#B89559] text-white">
                            <Gift size={21} />
                        </span>

                        <div>
                            <p className="text-[9px] font-bold uppercase tracking-[1.6px] text-[#DCC18F]">
                                Quick Actions
                            </p>

                            <h3 className="mt-1 text-[17px] font-extrabold text-white">
                                Manage your gifting store
                            </h3>

                            <p className="mt-1 text-[10px] leading-5 text-[#E1CFC5]">
                                Quickly access the important sections of your admin panel.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Link
                            href="/admin/gift-cards"
                            className="flex h-9 items-center gap-2 rounded-lg bg-[#B89559] px-3.5 text-[9px] font-bold text-white transition hover:bg-[#C7A96F]"
                        >
                            <Plus size={14} />
                            Add Gift Card
                        </Link>

                        <Link
                            href="/admin/orders"
                            className="flex h-9 items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3.5 text-[9px] font-bold text-white transition hover:bg-white/20"
                        >
                            <PackageCheck size={14} />
                            Manage Orders
                        </Link>

                        <Link
                            href="/admin/customers"
                            className="flex h-9 items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3.5 text-[9px] font-bold text-white transition hover:bg-white/20"
                        >
                            <Users size={14} />
                            Customers
                        </Link>
                    </div>
                </div>
            </section>

        </div>
    );
}
