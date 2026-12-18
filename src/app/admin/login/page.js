
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
    Gift,
    ShieldCheck,
    LockKeyhole,
    Mail,
    Eye,
    EyeOff,
    ArrowRight,
    ChartNoAxesCombined,
    Zap,
    CheckCircle2,
    XCircle,
    X
} from "lucide-react";

export default function LoginPage() {
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState(null);
    const [currentYear, setCurrentYear] = useState("");

    const toastTimerRef = useRef(null);

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const showToast = useCallback((message, type = "error") => {
        if (toastTimerRef.current) {
            clearTimeout(toastTimerRef.current);
        }

        const id = Date.now();

        setToast({
            id,
            message,
            type
        });

        toastTimerRef.current = setTimeout(() => {
            setToast((current) =>
                current?.id === id ? null : current
            );
        }, 3000);
    }, []);

    useEffect(() => {
        setCurrentYear(new Date().getFullYear());

        return () => {
            if (toastTimerRef.current) {
                clearTimeout(toastTimerRef.current);
            }
        };
    }, []);

    const closeToast = () => {
        if (toastTimerRef.current) {
            clearTimeout(toastTimerRef.current);
        }

        setToast(null);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        if (!form.email.trim() || !form.password) {
            showToast("Please enter your email and password.");
            return;
        }

        setLoading(true);

        try {
            const API_URL = (
                process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
            ).replace(/\/+$/, "");

            const response = await fetch(`${API_URL}/api/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },
                body: JSON.stringify({
                    email: form.email.trim().toLowerCase(),
                    password: form.password,
                    remember_me: rememberMe
                })
            });

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(
                    data?.message ||
                    data?.msg ||
                    "Login failed. Please check your credentials."
                );
            }

            if (!data || data.status !== true) {
                throw new Error(
                    data?.message ||
                    data?.msg ||
                    "Invalid email or password."
                );
            }

            if (!data.token || !data.user) {
                throw new Error("Invalid response received from server.");
            }

            if (data.user.role !== "admin") {
                throw new Error(
                    "You are not authorized to access the admin panel."
                );
            }

            localStorage.setItem("tranzift_token", data.token);

            localStorage.setItem(
                "tranzift_user",
                JSON.stringify(data.user)
            );

            showToast(
                data.message || data.msg || "Login successful! Welcome back.",
                "success"
            );

            window.setTimeout(() => {
                window.location.href = "/admin/dashboard";
            }, 1000);

        } catch (error) {
            showToast(
                error.message || "Unable to connect to the server.",
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#F8F5EF] text-[#2B2020]">

            {toast && (
                <div
                    key={toast.id}
                    className="fixed right-4 top-4 z-[999] w-[calc(100%-32px)] max-w-[310px] animate-in slide-in-from-top-2 fade-in duration-200 sm:right-6 sm:top-6"
                >
                    <div
                        className={`overflow-hidden rounded-[10px] border bg-white shadow-[0_10px_35px_rgba(43,25,25,0.12)] ${toast.type === "success"
                                ? "border-[#E1EDE2]"
                                : "border-[#F0DFDF]"
                            }`}
                    >
                        <div className="flex items-start gap-2.5 px-3 py-2.5">

                            <div
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${toast.type === "success"
                                        ? "bg-[#EDF6EF] text-[#398451]"
                                        : "bg-[#FCEFEF] text-[#C65353]"
                                    }`}
                            >
                                {toast.type === "success" ? (
                                    <CheckCircle2 size={15} />
                                ) : (
                                    <XCircle size={15} />
                                )}
                            </div>

                            <div className="min-w-0 flex-1 pt-0.5">
                                <p
                                    className={`text-[11px] font-extrabold leading-4 ${toast.type === "success"
                                            ? "text-[#286B3D]"
                                            : "text-[#A43D3D]"
                                        }`}
                                >
                                    {toast.type === "success"
                                        ? "Success"
                                        : "Login Failed"}
                                </p>

                                <p className="mt-0.5 break-words text-[10px] leading-[1.6] text-[#806D68]">
                                    {toast.message}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeToast}
                                aria-label="Close notification"
                                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#A18C82] transition hover:bg-[#F5F0EA] hover:text-[#51232D]"
                            >
                                <X size={13} />
                            </button>

                        </div>

                        <div className="h-[2px] w-full bg-[#F3EDE6]">
                            <div
                                className={`h-full origin-left animate-[toast-progress_3s_linear_forwards] ${toast.type === "success"
                                        ? "bg-[#4D9B61]"
                                        : "bg-[#CF6262]"
                                    }`}
                            />
                        </div>
                    </div>

                    <style jsx>{`
                        @keyframes toast-progress {
                            from {
                                transform: scaleX(1);
                            }
                            to {
                                transform: scaleX(0);
                            }
                        }
                    `}</style>
                </div>
            )}

            <div className="grid min-h-screen lg:grid-cols-[1.05fr_.95fr]">

                <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[#51232D] px-10 py-10 lg:flex xl:px-14 xl:py-12">

                    <div className="pointer-events-none absolute -right-56 top-[18%] h-[470px] w-[470px] rounded-full border border-[#B89559]/20 shadow-[0_0_0_40px_rgba(184,149,89,0.04),0_0_0_80px_rgba(184,149,89,0.025)]" />

                    <div className="pointer-events-none absolute -bottom-32 -left-36 h-[260px] w-[260px] rounded-full border border-[#B89559]/25" />

                    <div className="relative z-10">
                        <Link href="/" className="inline-flex items-center gap-2.5">
                            <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#B89559] text-white">
                                <Gift size={20} />
                            </span>

                            <span>
                                <span className="block text-[16px] font-extrabold tracking-wide text-white">
                                    tranzift<span className="text-[#DCC18F]">.</span>
                                </span>

                                <span className="mt-0.5 block text-[8px] uppercase tracking-[1.6px] text-[#E1CFC5]">
                                    Thoughtful Gifting
                                </span>
                            </span>
                        </Link>
                    </div>

                    <div className="relative z-10 my-12 max-w-[500px]">

                        <div className="inline-flex items-center gap-2 rounded-md border border-[#B89559]/35 bg-[#B89559]/15 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[1.2px] text-[#E8D2A7]">
                            <ShieldCheck size={13} />
                            Secure & Personal Experience
                        </div>

                        <h1 className="mt-7 font-serif text-[clamp(42px,4.8vw,64px)] font-semibold leading-[1.12] tracking-[-1px] text-[#F8F5EF]">
                            Make every
                            <span className="block text-[#DCC18F]">
                                moment
                            </span>
                            meaningful.
                        </h1>

                        <p className="mt-5 max-w-[380px] text-[12px] leading-[1.9] text-[#E1CFC5]">
                            Discover a world of thoughtful gifting. Manage your account, explore gift cards and make every occasion special with Tranzift.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-2.5">

                            <div className="flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.06] px-3 py-2.5 text-[9px] font-semibold text-[#F8F5EF]">
                                <LockKeyhole size={14} className="text-[#DCC18F]" />
                                Secure Access
                            </div>

                            <div className="flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.06] px-3 py-2.5 text-[9px] font-semibold text-[#F8F5EF]">
                                <ChartNoAxesCombined size={14} className="text-[#DCC18F]" />
                                Smart Management
                            </div>

                            <div className="flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.06] px-3 py-2.5 text-[9px] font-semibold text-[#F8F5EF]">
                                <Zap size={14} className="text-[#DCC18F]" />
                                Easy Experience
                            </div>

                        </div>
                    </div>

                    <div className="relative z-10 flex items-center justify-between gap-4 border-t border-white/15 pt-5 text-[9px] text-[#D5C0B7]">
                        <span>
                            <ShieldCheck size={13} className="mr-1.5 inline text-[#DCC18F]" />
                            Your security matters to us
                        </span>

                        <span>
                            Tranzift © {currentYear || "2026"}
                        </span>
                    </div>

                </section>

                <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F8F5EF] px-5 py-8 sm:px-8 lg:px-10 xl:px-12">

                    <div className="pointer-events-none absolute right-0 top-0 h-[300px] w-[300px] rounded-full bg-[#B89559]/10 blur-[90px]" />

                    <div className="relative z-10 w-full max-w-[370px]">

                        <Link href="/" className="mb-10 inline-flex items-center gap-2.5 lg:hidden">
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#51232D] text-[#E8D2A7]">
                                <Gift size={19} />
                            </span>

                            <span className="text-base font-extrabold tracking-wide text-[#51232D]">
                                tranzift<span className="text-[#B89559]">.</span>
                            </span>
                        </Link>

                        <div className="mb-7">

                            <div className="mb-4 flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[1.8px] text-[#946F3D]">
                                <span className="h-px w-5 bg-[#B89559]" />
                                Welcome to Tranzift
                            </div>

                            <h2 className="font-serif text-[36px] font-semibold leading-tight tracking-[-0.6px] text-[#51232D] sm:text-[39px]">
                                Welcome back.
                            </h2>

                            <p className="mt-2.5 text-[11px] leading-[1.8] text-[#806D68]">
                                Sign in to your account and continue your gifting journey.
                            </p>

                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">

                            <div>
                                <label htmlFor="email" className="mb-2 block text-[10px] font-bold text-[#51232D]">
                                    Email Address
                                </label>

                                <div className="group relative">
                                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A18C82] transition group-focus-within:text-[#B89559]" />

                                    <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="Enter your email address"
                                        autoComplete="username"
                                        required
                                        className="h-[44px] w-full rounded-md border border-[#E5DAD0] bg-white pl-10 pr-3.5 text-[11px] text-[#51232D] outline-none transition placeholder:text-[10px] placeholder:text-[#A99B92] focus:border-[#B89559] focus:ring-4 focus:ring-[#B89559]/10"
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="mb-2 flex items-center justify-between gap-3">
                                    <label htmlFor="password" className="text-[10px] font-bold text-[#51232D]">
                                        Password
                                    </label>

                                    <Link href="/forgot-password" className="text-[9px] font-bold text-[#946F3D] transition hover:text-[#51232D]">
                                        Forgot password?
                                    </Link>
                                </div>

                                <div className="group relative">
                                    <LockKeyhole size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A18C82] transition group-focus-within:text-[#B89559]" />

                                    <input
                                        type={showPassword ? "text" : "password"}
                                        id="password"
                                        name="password"
                                        value={form.password}
                                        onChange={handleChange}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        required
                                        className="h-[44px] w-full rounded-md border border-[#E5DAD0] bg-white pl-10 pr-11 text-[11px] text-[#51232D] outline-none transition placeholder:text-[10px] placeholder:text-[#A99B92] focus:border-[#B89559] focus:ring-4 focus:ring-[#B89559]/10"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                        className="absolute right-0 top-0 flex h-[44px] w-10 items-center justify-center text-[#A18C82] transition hover:text-[#946F3D]"
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-center justify-between gap-3 pt-0.5">

                                <label className="flex cursor-pointer items-center gap-2 text-[10px] text-[#806D68]">
                                    <input
                                        type="checkbox"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                        className="h-3.5 w-3.5 cursor-pointer accent-[#51232D]"
                                    />
                                    Remember me
                                </label>

                                <span className="flex items-center gap-1 text-[9px] text-[#94847A]">
                                    <ShieldCheck size={13} className="text-[#B89559]" />
                                    Secure Login
                                </span>

                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="group flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-md border border-[#51232D] bg-[#51232D] text-[10px] font-extrabold tracking-[0.3px] text-[#F8F5EF] transition duration-300 hover:-translate-y-0.5 hover:border-[#6B3440] hover:bg-[#6B3440] hover:shadow-[0_8px_25px_rgba(81,35,45,0.18)] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? (
                                    <>
                                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                        Signing in...
                                    </>
                                ) : (
                                    <>
                                        Sign In to Account
                                        <ArrowRight size={15} className="transition duration-300 group-hover:translate-x-1" />
                                    </>
                                )}
                            </button>

                        </form>

                        <div className="mt-6 flex items-center justify-center gap-2 text-[9px] text-[#94847A]">
                            <ShieldCheck size={14} className="text-[#B89559]" />
                            Your connection and account are protected.
                        </div>

                        <div className="mt-9 border-t border-[#E8DED2] pt-5 text-center text-[10px] leading-6 text-[#94847A]">
                            © {currentYear || "2026"}
                            <span className="ms-1 font-bold text-[#51232D]">
                                Tranzift
                            </span>
                            . All rights reserved.
                        </div>

                    </div>
                </section>
            </div>
        </main>
    );
}
