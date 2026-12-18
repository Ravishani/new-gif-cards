
"use client";

import { useEffect, useRef, useState } from "react";
import {
    X,
    UserRound,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    Gift,
    ArrowRight,
    Sparkles,
    ChevronDown,
    ShieldCheck,
    Search,
    Check,
    Heart,
    LoaderCircle,
    CircleCheck,
    CircleAlert,
} from "lucide-react";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const countries = [
    { code: "IN", name: "India", dial: "+91", flag: "🇮🇳", min: 10, max: 10 },
    { code: "US", name: "United States", dial: "+1", flag: "🇺🇸", min: 10, max: 10 },
    { code: "GB", name: "United Kingdom", dial: "+44", flag: "🇬🇧", min: 10, max: 10 },
    { code: "AE", name: "United Arab Emirates", dial: "+971", flag: "🇦🇪", min: 9, max: 9 },
    { code: "CA", name: "Canada", dial: "+1", flag: "🇨🇦", min: 10, max: 10 },
    { code: "AU", name: "Australia", dial: "+61", flag: "🇦🇺", min: 9, max: 9 },
    { code: "SG", name: "Singapore", dial: "+65", flag: "🇸🇬", min: 8, max: 8 },
    { code: "SA", name: "Saudi Arabia", dial: "+966", flag: "🇸🇦", min: 9, max: 9 },
    { code: "QA", name: "Qatar", dial: "+974", flag: "🇶🇦", min: 8, max: 8 },
    { code: "KW", name: "Kuwait", dial: "+965", flag: "🇰🇼", min: 8, max: 8 },
    { code: "OM", name: "Oman", dial: "+968", flag: "🇴🇲", min: 8, max: 8 },
    { code: "BH", name: "Bahrain", dial: "+973", flag: "🇧🇭", min: 8, max: 8 },
    { code: "PK", name: "Pakistan", dial: "+92", flag: "🇵🇰", min: 10, max: 10 },
    { code: "BD", name: "Bangladesh", dial: "+880", flag: "🇧🇩", min: 10, max: 10 },
    { code: "NP", name: "Nepal", dial: "+977", flag: "🇳🇵", min: 10, max: 10 },
    { code: "LK", name: "Sri Lanka", dial: "+94", flag: "🇱🇰", min: 9, max: 9 },
    { code: "DE", name: "Germany", dial: "+49", flag: "🇩🇪", min: 10, max: 11 },
    { code: "FR", name: "France", dial: "+33", flag: "🇫🇷", min: 9, max: 9 },
    { code: "IT", name: "Italy", dial: "+39", flag: "🇮🇹", min: 9, max: 10 },
    { code: "ES", name: "Spain", dial: "+34", flag: "🇪🇸", min: 9, max: 9 },
    { code: "NL", name: "Netherlands", dial: "+31", flag: "🇳🇱", min: 9, max: 9 },
    { code: "NZ", name: "New Zealand", dial: "+64", flag: "🇳🇿", min: 8, max: 10 },
    { code: "JP", name: "Japan", dial: "+81", flag: "🇯🇵", min: 10, max: 11 },
    { code: "CN", name: "China", dial: "+86", flag: "🇨🇳", min: 11, max: 11 },
    { code: "ZA", name: "South Africa", dial: "+27", flag: "🇿🇦", min: 9, max: 9 },
];

export default function AuthModal({
    isOpen,
    onClose,
    onAuthSuccess,
    initialMode = "login",
}) {
    const [mode, setMode] = useState(initialMode);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [showCountries, setShowCountries] = useState(false);
    const [countrySearch, setCountrySearch] = useState("");
    const [rememberMe, setRememberMe] = useState(true);
    const [selectedCountry, setSelectedCountry] = useState(countries[0]);
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState(null);

    const countryRef = useRef(null);
    const toastTimerRef = useRef(null);
    const redirectTimerRef = useRef(null);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
    });

    const showToast = (message, type = "success") => {
        if (toastTimerRef.current) {
            clearTimeout(toastTimerRef.current);
        }

        setToast({
            id: Date.now(),
            message,
            type,
        });

        toastTimerRef.current = setTimeout(() => {
            setToast(null);
        }, 3000);
    };

    useEffect(() => {
        if (!isOpen) return;

        const previousOverflow = document.body.style.overflow;

        const handleEscape = (event) => {
            if (event.key === "Escape" && !loading) {
                onClose();
            }
        };

        const handleOutsideClick = (event) => {
            if (
                countryRef.current &&
                !countryRef.current.contains(event.target)
            ) {
                setShowCountries(false);
            }
        };

        document.body.style.overflow = "hidden";

        document.addEventListener("keydown", handleEscape);
        document.addEventListener("mousedown", handleOutsideClick);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", handleEscape);
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, [isOpen, onClose, loading]);

    useEffect(() => {
        if (!isOpen) return;

        setMode(initialMode);
        setShowPassword(false);
        setShowConfirmPassword(false);
        setShowCountries(false);
        setCountrySearch("");
        setToast(null);

        setFormData({
            name: "",
            email: "",
            phone: "",
            password: "",
            confirmPassword: "",
        });
    }, [isOpen, initialMode]);

    useEffect(() => {
        return () => {
            if (toastTimerRef.current) {
                clearTimeout(toastTimerRef.current);
            }

            if (redirectTimerRef.current) {
                clearTimeout(redirectTimerRef.current);
            }
        };
    }, []);

    if (!isOpen) return null;

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]:
                name === "phone"
                    ? value.replace(/\D/g, "").slice(0, selectedCountry.max)
                    : value,
        }));
    };

    const switchMode = (newMode) => {
        if (loading) return;

        setMode(newMode);
        setShowPassword(false);
        setShowConfirmPassword(false);
        setShowCountries(false);
        setToast(null);
    };

    const handleCountryChange = (country) => {
        setSelectedCountry(country);
        setShowCountries(false);
        setCountrySearch("");

        setFormData((previous) => ({
            ...previous,
            phone: previous.phone.slice(0, country.max),
        }));
    };

    const filteredCountries = countries.filter((country) =>
        `${country.name} ${country.dial} ${country.code}`
            .toLowerCase()
            .includes(countrySearch.toLowerCase())
    );

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (loading) return;

        const isLogin = mode === "login";

        if (
            !isLogin &&
            formData.password !== formData.confirmPassword
        ) {
            showToast("Passwords do not match.", "error");
            return;
        }

        if (
            !isLogin &&
            (formData.phone.length < selectedCountry.min ||
                formData.phone.length > selectedCountry.max)
        ) {
            showToast("Please enter a valid phone number.", "error");
            return;
        }

        setLoading(true);

        try {
            const endpoint = isLogin
                ? "/api/auth/login"
                : "/api/auth/register";

            const payload = isLogin
                ? {
                    email: formData.email.trim(),
                    password: formData.password,
                    rememberMe,
                }
                : {
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    mobile: `${selectedCountry.dial}${formData.phone}`,
                    password: formData.password,
                };

            const response = await fetch(`${API_URL}${endpoint}`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (!response.ok || !data.status) {
                throw new Error(
                    data.message || "Authentication failed."
                );
            }

            if (!data.user) {
                throw new Error(
                    "User information was not returned by server."
                );
            }

            const user = {
                ...data.user,
                role: data.user.role === "admin" ? "admin" : "customer",
            };

            showToast(
                data.message || "Authentication successful.",
                "success"
            );

            if (user.role === "admin") {
                window.location.href = "/admin/dashboard";
                return;
            }

            if (onAuthSuccess) {
                await onAuthSuccess({ user });
            }

            redirectTimerRef.current = setTimeout(() => {
                onClose();
            }, 700);
        } catch (error) {
            showToast(
                error.message || "Something went wrong.",
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "h-[44px] w-full rounded-[10px] border border-[#eae1da] bg-[#fffdfa] pl-10 pr-3 text-[12px] font-medium text-[#51232d] outline-none transition-all placeholder:font-normal placeholder:text-[#b8aaa1] hover:border-[#d8c6b7] focus:border-[#b89559] focus:bg-white focus:ring-[3px] focus:ring-[#b89559]/10 disabled:opacity-60";

    const labelClass =
        "mb-1.5 flex items-center gap-1.5 text-[10px] font-bold tracking-[0.3px] text-[#725c53]";

    const iconClass =
        "absolute left-3.5 top-1/2 -translate-y-1/2 text-[#b39a87]";

    return (
        <>
            <div
                className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-[#211316]/70 p-3 backdrop-blur-[6px] sm:p-5"
                onMouseDown={(event) => {
                    if (
                        event.target === event.currentTarget &&
                        !loading
                    ) {
                        onClose();
                    }
                }}
            >
                <div
                    className={`relative my-auto flex w-full overflow-hidden rounded-[20px] bg-white shadow-[0_30px_100px_rgba(25,10,10,0.28)] animate-in fade-in zoom-in-95 duration-200 ${
                        mode === "login" ? "max-w-[680px]" : "max-w-[900px]"
                    }`}
                >
                    <div
                        className={`relative hidden flex-col justify-between overflow-hidden bg-[#51232d] p-8 text-white md:flex ${
                            mode === "login" ? "w-[38%]" : "w-[36%]"
                        }`}
                    >
                        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/[0.08]" />
                        <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full border border-white/[0.08]" />
                        <div className="absolute bottom-24 right-[-60px] h-44 w-44 rounded-full border border-[#d9b77e]/20" />

                        <div className="relative z-10">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#d6b47b] to-[#a47a43] text-white shadow-lg">
                                    <Gift size={22} />
                                </div>

                                <div>
                                    <h2 className="font-serif text-[25px] font-bold tracking-wide">
                                        Tranzift
                                    </h2>
                                    <p className="mt-[-2px] text-[8px] font-medium tracking-[3px] text-[#e8cfa6]">
                                        THOUGHTFUL GIFTING
                                    </p>
                                </div>
                            </div>

                            <div className="mt-[85px]">
                                <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-full border border-[#d9b77e]/40 bg-white/[0.06] text-[#d9b77e]">
                                    <Sparkles size={19} />
                                </div>

                                <h3 className="font-serif text-[36px] leading-[1.16]">
                                    Make every
                                    <br />
                                    moment
                                    <br />
                                    <span className="italic text-[#d9b77e]">
                                        memorable.
                                    </span>
                                </h3>

                                <p className="mt-5 max-w-[225px] text-[11px] leading-6 text-white/60">
                                    Discover thoughtful gifts and turn every
                                    celebration into a beautiful memory.
                                </p>
                            </div>
                        </div>

                        <div className="relative z-10 border-t border-white/15 pt-5">
                            <div className="flex items-center gap-2 text-[#e8cfa6]">
                                <Heart size={14} />
                                <span className="text-[10px] tracking-wide text-white/65">
                                    A little something for every special moment.
                                </span>
                            </div>
                        </div>
                    </div>

                    <div
                        className={`relative max-h-[calc(100dvh-24px)] w-full overflow-y-auto p-5 sm:p-8 ${
                            mode === "login" ? "md:w-[62%]" : "md:w-[64%]"
                        }`}
                    >
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="absolute right-4 top-4 z-30 flex h-8 w-8 items-center justify-center rounded-full border border-[#eee5df] bg-white text-[#806e67] shadow-sm transition hover:border-[#51232d] hover:bg-[#51232d] hover:text-white disabled:opacity-50"
                            aria-label="Close modal"
                        >
                            <X size={15} />
                        </button>

                        <div className="mb-5 pr-8">
                            <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#f8f1eb] text-[#a77d55] md:hidden">
                                <Gift size={19} />
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="h-[2px] w-5 rounded-full bg-[#b89559]" />
                                <p className="text-[9px] font-bold uppercase tracking-[2px] text-[#b89559]">
                                    Welcome to Tranzift
                                </p>
                            </div>

                            <h2 className="mt-2 font-serif text-[28px] font-semibold tracking-tight text-[#51232d]">
                                {mode === "login"
                                    ? "Welcome Back"
                                    : "Create Your Account"}
                            </h2>

                            <p className="mt-1 text-[11px] text-[#9c8a81]">
                                {mode === "login"
                                    ? "Sign in to continue your gifting journey."
                                    : "Join us and make gifting more special."}
                            </p>
                        </div>

                        <div className="mb-5 grid grid-cols-2 rounded-[10px] border border-[#eee7e1] bg-[#faf8f5] p-1">
                            <button
                                type="button"
                                disabled={loading}
                                onClick={() => switchMode("login")}
                                className={`h-9 rounded-lg text-[11px] font-bold transition-all ${
                                    mode === "login"
                                        ? "bg-white text-[#51232d] shadow-[0_2px_8px_rgba(60,30,20,0.08)]"
                                        : "text-[#a3948c] hover:text-[#51232d]"
                                }`}
                            >
                                Sign In
                            </button>

                            <button
                                type="button"
                                disabled={loading}
                                onClick={() => switchMode("register")}
                                className={`h-9 rounded-lg text-[11px] font-bold transition-all ${
                                    mode === "register"
                                        ? "bg-white text-[#51232d] shadow-[0_2px_8px_rgba(60,30,20,0.08)]"
                                        : "text-[#a3948c] hover:text-[#51232d]"
                                }`}
                            >
                                Create Account
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div
                                className={`grid grid-cols-1 gap-x-4 gap-y-3 ${
                                    mode === "register" ? "sm:grid-cols-2" : ""
                                }`}
                            >
                                {mode === "register" && (
                                    <div>
                                        <label className={labelClass}>
                                            Full Name
                                        </label>
                                        <div className="relative">
                                            <UserRound
                                                size={15}
                                                className={iconClass}
                                            />
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                placeholder="Enter full name"
                                                className={inputClass}
                                                autoComplete="name"
                                                required
                                                disabled={loading}
                                            />
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <label className={labelClass}>
                                        Email Address
                                    </label>
                                    <div className="relative">
                                        <Mail
                                            size={15}
                                            className={iconClass}
                                        />
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="Enter email address"
                                            className={inputClass}
                                            autoComplete="email"
                                            required
                                            disabled={loading}
                                        />
                                    </div>
                                </div>

                                {mode === "register" && (
                                    <div>
                                        <label className={labelClass}>
                                            Phone Number
                                        </label>
                                        <div className="flex h-[44px] w-full rounded-[10px] border border-[#eae1da] bg-[#fffdfa] transition-all focus-within:border-[#b89559] focus-within:ring-[3px] focus-within:ring-[#b89559]/10">
                                            <div
                                                ref={countryRef}
                                                className="relative shrink-0"
                                            >
                                                <button
                                                    type="button"
                                                    disabled={loading}
                                                    onClick={() => {
                                                        setShowCountries(!showCountries);
                                                        setCountrySearch("");
                                                    }}
                                                    className="flex h-full items-center gap-1.5 rounded-l-[10px] border-r border-[#eae1da] px-2.5 text-[11px] font-semibold text-[#51232d] transition hover:bg-[#f8f3ed]"
                                                >
                                                    <span className="text-[17px]">
                                                        {selectedCountry.flag}
                                                    </span>
                                                    <span>
                                                        {selectedCountry.dial}
                                                    </span>
                                                    <ChevronDown
                                                        size={12}
                                                        className={`text-[#a58f82] transition ${
                                                            showCountries
                                                                ? "rotate-180"
                                                                : ""
                                                        }`}
                                                    />
                                                </button>

                                                {showCountries && (
                                                    <div className="absolute left-0 top-[calc(100%+8px)] z-50 w-[260px] overflow-hidden rounded-xl border border-[#eee3da] bg-white shadow-[0_15px_45px_rgba(40,20,15,0.16)]">
                                                        <div className="border-b border-[#f0e8e1] p-2.5">
                                                            <div className="relative">
                                                                <Search
                                                                    size={14}
                                                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#ae9b8e]"
                                                                />
                                                                <input
                                                                    type="text"
                                                                    value={countrySearch}
                                                                    onChange={(event) =>
                                                                        setCountrySearch(event.target.value)
                                                                    }
                                                                    placeholder="Search country..."
                                                                    className="h-9 w-full rounded-lg border border-[#eee5df] bg-[#fffdfa] pl-9 pr-3 text-[11px] text-[#51232d] outline-none focus:border-[#b89559]"
                                                                />
                                                            </div>
                                                        </div>

                                                        <div className="max-h-[210px] overflow-y-auto p-1.5">
                                                            {filteredCountries.length > 0 ? (
                                                                filteredCountries.map((country) => (
                                                                    <button
                                                                        type="button"
                                                                        key={country.code}
                                                                        onClick={() =>
                                                                            handleCountryChange(country)
                                                                        }
                                                                        className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition hover:bg-[#f8f3ed] ${
                                                                            selectedCountry.code === country.code
                                                                                ? "bg-[#f8f3ed]"
                                                                                : ""
                                                                        }`}
                                                                    >
                                                                        <span className="text-[18px]">
                                                                            {country.flag}
                                                                        </span>
                                                                        <span className="flex-1 text-[11px] font-medium text-[#705d53]">
                                                                            {country.name}
                                                                        </span>
                                                                        <span className="text-[10px] text-[#a58f82]">
                                                                            {country.dial}
                                                                        </span>
                                                                        {selectedCountry.code === country.code && (
                                                                            <Check
                                                                                size={13}
                                                                                className="text-[#b89559]"
                                                                            />
                                                                        )}
                                                                    </button>
                                                                ))
                                                            ) : (
                                                                <p className="px-3 py-5 text-center text-[11px] text-[#a3948c]">
                                                                    No country found
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            <input
                                                type="tel"
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleChange}
                                                placeholder={`${selectedCountry.min}${selectedCountry.min === selectedCountry.max ? " digits" : `-${selectedCountry.max} digits`}`}
                                                className="h-full min-w-0 flex-1 rounded-r-[10px] bg-transparent px-2.5 text-[12px] font-medium text-[#51232d] outline-none placeholder:font-normal placeholder:text-[#b8aaa1]"
                                                autoComplete="tel-national"
                                                inputMode="numeric"
                                                maxLength={selectedCountry.max}
                                                pattern={`[0-9]{${selectedCountry.min},${selectedCountry.max}}`}
                                                required
                                                disabled={loading}
                                            />
                                        </div>

                                        <p className="mt-1 text-[9px] text-[#a3948c]">
                                            Enter{" "}
                                            {selectedCountry.min === selectedCountry.max
                                                ? `${selectedCountry.min} digits`
                                                : `${selectedCountry.min} to ${selectedCountry.max} digits`}
                                        </p>
                                    </div>
                                )}

                                <div>
                                    <label className={labelClass}>
                                        Password
                                    </label>
                                    <div className="relative">
                                        <LockKeyhole
                                            size={15}
                                            className={iconClass}
                                        />
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="Enter password"
                                            className={`${inputClass} pr-10`}
                                            autoComplete={
                                                mode === "login"
                                                    ? "current-password"
                                                    : "new-password"
                                            }
                                            required
                                            minLength={8}
                                            disabled={loading}
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(!showPassword)
                                            }
                                            disabled={loading}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a58f82] transition hover:text-[#51232d]"
                                            aria-label="Toggle password visibility"
                                        >
                                            {showPassword ? (
                                                <EyeOff size={15} />
                                            ) : (
                                                <Eye size={15} />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {mode === "register" && (
                                    <div>
                                        <label className={labelClass}>
                                            Confirm Password
                                        </label>
                                        <div className="relative">
                                            <LockKeyhole
                                                size={15}
                                                className={iconClass}
                                            />
                                            <input
                                                type={
                                                    showConfirmPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                name="confirmPassword"
                                                value={formData.confirmPassword}
                                                onChange={handleChange}
                                                placeholder="Confirm password"
                                                className={`${inputClass} pr-10`}
                                                autoComplete="new-password"
                                                required
                                                minLength={8}
                                                disabled={loading}
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowConfirmPassword(
                                                        !showConfirmPassword
                                                    )
                                                }
                                                disabled={loading}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a58f82] transition hover:text-[#51232d]"
                                                aria-label="Toggle confirm password visibility"
                                            >
                                                {showConfirmPassword ? (
                                                    <EyeOff size={15} />
                                                ) : (
                                                    <Eye size={15} />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {mode === "login" && (
                                <div className="mt-3 flex items-center justify-between">
                                    <label className="flex cursor-pointer items-center gap-2 text-[10px] text-[#8f7e74]">
                                        <input
                                            type="checkbox"
                                            checked={rememberMe}
                                            onChange={(event) =>
                                                setRememberMe(event.target.checked)
                                            }
                                            className="h-3.5 w-3.5 accent-[#51232d]"
                                            disabled={loading}
                                        />
                                        Remember me
                                    </label>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            showToast(
                                                "Forgot password functionality is not configured yet.",
                                                "error"
                                            )
                                        }
                                        className="text-[10px] font-bold text-[#a77d55] transition hover:text-[#51232d]"
                                    >
                                        Forgot Password?
                                    </button>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="group mt-5 flex h-[47px] w-full items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#51232d] to-[#713744] text-[11px] font-bold tracking-wide text-white shadow-[0_8px_20px_rgba(81,35,45,0.16)] transition-all hover:-translate-y-[1px] hover:shadow-[0_10px_25px_rgba(81,35,45,0.23)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {loading ? (
                                    <>
                                        <LoaderCircle
                                            size={16}
                                            className="animate-spin"
                                        />
                                        {mode === "login"
                                            ? "Signing In..."
                                            : "Creating Account..."}
                                    </>
                                ) : (
                                    <>
                                        {mode === "login"
                                            ? "Sign In to Your Account"
                                            : "Create My Account"}
                                        <ArrowRight
                                            size={15}
                                            className="transition-transform group-hover:translate-x-1"
                                        />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="mt-5 flex items-center justify-center gap-2 text-[#a3948c]">
                            <ShieldCheck size={13} />
                            <p className="text-[9px]">
                                Your information is kept safe and secure.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {toast && (
                <div
                    key={toast.id}
                    className="fixed right-4 top-4 z-[200] w-[calc(100%-32px)] max-w-[310px] overflow-hidden rounded-[10px] border border-[#eee8e2] bg-white shadow-[0_8px_30px_rgba(45,25,20,0.13)] animate-in slide-in-from-top-2 fade-in duration-200 sm:right-5 sm:top-5"
                    role="alert"
                    aria-live="polite"
                >
                    <div className="flex items-center gap-2.5 px-3 py-3">
                        <div
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                                toast.type === "success"
                                    ? "bg-[#edf6ef] text-[#398454]"
                                    : "bg-[#fff1ef] text-[#c45243]"
                            }`}
                        >
                            {toast.type === "success" ? (
                                <CircleCheck size={16} strokeWidth={2.2} />
                            ) : (
                                <CircleAlert size={16} strokeWidth={2.2} />
                            )}
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-bold leading-4 text-[#51232d]">
                                {toast.type === "success"
                                    ? "Success"
                                    : "Unable to continue"}
                            </p>

                            <p className="mt-0.5 break-words text-[10px] leading-[15px] text-[#82746d]">
                                {toast.message}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                clearTimeout(toastTimerRef.current);
                                setToast(null);
                            }}
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#aa9c94] transition hover:bg-[#f7f3ef] hover:text-[#51232d]"
                            aria-label="Close notification"
                        >
                            <X size={14} />
                        </button>
                    </div>

                    <div className="h-[2px] w-full bg-[#f4f0ec]">
                        <div
                            key={toast.id}
                            className={`h-full origin-left animate-[toastProgress_3s_linear_forwards] ${
                                toast.type === "success"
                                    ? "bg-[#b89559]"
                                    : "bg-[#c45243]"
                            }`}
                        />
                    </div>
                </div>
            )}

            <style jsx>{`
                @keyframes toastProgress {
                    from {
                        transform: scaleX(1);
                    }
                    to {
                        transform: scaleX(0);
                    }
                }
            `}</style>
        </>
    );
}
