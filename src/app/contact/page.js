
"use client";

import { useEffect, useState } from "react";
import {
    Mail,
    Phone,
    MapPin,
    ArrowUpRight,
    Clock,
    Headphones,
    Heart,
    Sparkles,
    ChevronRight,
} from "lucide-react";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = API_BASE.endsWith("/api")
    ? API_BASE
    : `${API_BASE}/api`;

const DEFAULT_COLORS = {
    primaryColor: "#5A2020",
    secondaryColor: "#FF9500",
    accentColor: "#CEB282",
    backgroundColor: "#FFFFFF",
    surfaceColor: "#FFFFFF",
    textColor: "#35151D",
};

const SocialIcon = ({ name, size = 15 }) => {
    const common = {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "currentColor",
        "aria-hidden": true,
    };

    const icons = {
        Facebook: (
            <svg {...common}>
                <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V21h3.4z" />
            </svg>
        ),
        Instagram: (
            <svg {...common}>
                <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
                <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
                <circle cx="17.5" cy="6.8" r="1.2" />
            </svg>
        ),
        Twitter: (
            <svg {...common}>
                <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-7.5L5.5 22H2.4l7.3-8.4L1.9 2h6.5l4.4 6.9L18.9 2zm-1.1 18h1.7L7.4 3.9H5.6L17.8 20z" />
            </svg>
        ),
        YouTube: (
            <svg {...common}>
                <path d="M23 7.1a3 3 0 0 0-2.1-2.1C19 4.5 12 4.5 12 4.5s-7 0-8.9.5A3 3 0 0 0 1 7.1 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.9A3 3 0 0 0 3.1 19c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.9 31 31 0 0 0-.5-4.9zM9.5 15.5v-7l6 3.5-6 3.5z" />
            </svg>
        ),
        LinkedIn: (
            <svg {...common}>
                <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM8.3 18H5.5V9h2.8v9zM6.9 7.8a1.6 1.6 0 1 1 0-3.2 1.6 1.6 0 0 1 0 3.2zM18.5 18h-2.8v-4.4c0-1.1 0-2.5-1.5-2.5s-1.7 1.2-1.7 2.4V18H9.7V9h2.7v1.2h.1a3 3 0 0 1 2.7-1.5c2.9 0 3.3 1.9 3.3 4.3V18z" />
            </svg>
        ),
    };

    return icons[name] || null;
};

export default function ContactPage() {
    const [settings, setSettings] = useState({});
    const [colors, setColors] = useState(DEFAULT_COLORS);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const fetchContactSettings = async () => {
            try {
                const response = await fetch(`${API_URL}/site-settings`, {
                    cache: "no-store",
                    headers: {
                        Accept: "application/json",
                    },
                });

                if (!response.ok) {
                    throw new Error("Unable to load contact settings");
                }

                const result = await response.json();

                const data =
                    result?.data?.settings ||
                    result?.data?.siteSettings ||
                    result?.data ||
                    result?.settings ||
                    result?.siteSettings ||
                    {};

                if (active && result?.success !== false) {
                    setSettings(data);
                }
            } catch (error) {
                console.error("Contact settings error:", error);
            }
        };

        const fetchWebsiteColors = async () => {
            try {
                const response = await fetch(`${API_URL}/website-colors`, {
                    cache: "no-store",
                    headers: {
                        Accept: "application/json",
                    },
                });

                if (!response.ok) {
                    throw new Error("Unable to load website colors");
                }

                const result = await response.json();

                if (active && result?.success && result?.data) {
                    setColors({
                        ...DEFAULT_COLORS,
                        ...Object.fromEntries(
                            Object.entries(DEFAULT_COLORS).map(
                                ([key, fallback]) => [
                                    key,
                                    result.data[key] || fallback,
                                ]
                            )
                        ),
                    });
                }
            } catch (error) {
                console.error("Website colors error:", error);
            }
        };

        const loadPageData = async () => {
            await Promise.all([
                fetchContactSettings(),
                fetchWebsiteColors(),
            ]);

            if (active) {
                setLoading(false);
            }
        };

        const handleColorsUpdate = () => {
            fetchWebsiteColors();
        };

        loadPageData();

        window.addEventListener(
            "websiteColorsUpdated",
            handleColorsUpdate
        );

        return () => {
            active = false;
            window.removeEventListener(
                "websiteColorsUpdated",
                handleColorsUpdate
            );
        };
    }, []);

    const themeStyle = {
        "--website-primary": colors.primaryColor,
        "--website-secondary": colors.secondaryColor,
        "--website-accent": colors.accentColor,
        "--website-background": colors.backgroundColor,
        "--website-surface": colors.surfaceColor,
        "--website-text": colors.textColor,
        "--website-border": `color-mix(in srgb, ${colors.secondaryColor} 24%, ${colors.backgroundColor})`,
        "--website-muted": `color-mix(in srgb, ${colors.textColor} 65%, ${colors.backgroundColor})`,
    };

    const email = settings.email || "";
    const phone = settings.phone || "";
    const alternatePhone = settings.alternatePhone || "";

    const addressParts = [
        settings.address,
        settings.city,
        settings.state,
        settings.country,
        settings.pincode || settings.postalCode,
    ].filter(Boolean);

    const fullAddress = addressParts.join(", ");

    const mapUrl = fullAddress
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`
        : "";

    const normalizeSocialUrl = (url) => {
        if (!url) return "";

        return /^https?:\/\//i.test(url)
            ? url
            : `https://${url}`;
    };

    const socialLinks = [
        {
            name: "Facebook",
            url:
                settings.facebook ||
                settings.facebookUrl ||
                settings.socialMedia?.facebook,
        },
        {
            name: "Instagram",
            url:
                settings.instagram ||
                settings.instagramUrl ||
                settings.socialMedia?.instagram,
        },
        {
            name: "Twitter",
            url:
                settings.twitter ||
                settings.twitterUrl ||
                settings.socialMedia?.twitter,
        },
        {
            name: "YouTube",
            url:
                settings.youtube ||
                settings.youtubeUrl ||
                settings.socialMedia?.youtube,
        },
        {
            name: "LinkedIn",
            url:
                settings.linkedin ||
                settings.linkedinUrl ||
                settings.socialMedia?.linkedin,
        },
    ].filter((item) => item.url);

    const contactDetails = [
        {
            icon: Mail,
            label: "Email",
            value: email,
            href: email ? `mailto:${email}` : "",
            action: "Write to us",
        },
        {
            icon: Phone,
            label: "Phone",
            value: phone,
            href: phone
                ? `tel:${phone.replace(/[^\d+]/g, "")}`
                : "",
            action: "Call us",
        },
        {
            icon: MapPin,
            label: "Our Location",
            value: fullAddress,
            href: mapUrl,
            action: "View on map",
        },
    ].filter((item) => item.value);

    if (loading) {
        return (
            <main
                style={themeStyle}
                className="min-h-[320px] bg-[var(--website-background)] px-4 py-12"
            >
                <div className="mx-auto max-w-5xl animate-pulse">
                    <div className="mx-auto h-5 w-32 rounded bg-[var(--website-primary)]/10" />
                    <div className="mx-auto mt-3 h-3 w-64 rounded bg-[var(--website-primary)]/10" />
                    <div className="mt-8 h-64 rounded-xl bg-[var(--website-primary)]/5" />
                </div>
            </main>
        );
    }

    return (
        <main
            style={themeStyle}
            className="overflow-hidden bg-[var(--website-background)] text-[var(--website-text)]"
        >
            <section className="px-4 pb-8 pt-10 sm:pt-14">
                <div className="mx-auto max-w-5xl text-center">
                    <div className="inline-flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.24em] text-[var(--website-secondary)]">
                        <span className="h-px w-7 bg-[var(--website-secondary)]" />
                        We Are Always Here
                        <span className="h-px w-7 bg-[var(--website-secondary)]" />
                    </div>

                    <h1 className="mt-3 font-serif text-[29px] font-medium leading-tight sm:text-4xl">
                        Let's Make Something
                        <br />
                        <span className="italic text-[var(--website-secondary)]">
                            Special Together.
                        </span>
                    </h1>

                    <p className="mx-auto mt-3 max-w-md text-[11px] leading-6 text-[var(--website-muted)] sm:text-xs">
                        We'd love to hear from you. Get in touch with our team
                        for any questions, assistance or simply to say hello.
                    </p>

                    {settings.contactDescription && (
                        <p className="mx-auto mt-1 max-w-md text-[10px] leading-5 text-[var(--website-muted)]">
                            {settings.contactDescription}
                        </p>
                    )}
                </div>
            </section>

            <section className="mx-auto max-w-5xl px-4 pb-12 sm:px-6 sm:pb-16">
                <div className="grid overflow-hidden rounded-xl border border-[var(--website-border)] bg-[var(--website-surface)] shadow-[0_8px_35px_rgba(50,30,20,0.04)] lg:grid-cols-[1fr_0.8fr]">
                    <div className="p-5 sm:p-8">
                        <div className="flex items-center justify-between gap-3 border-b border-[var(--website-border)] pb-4">
                            <div>
                                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[var(--website-secondary)]">
                                    Contact Details
                                </p>
                                <h2 className="mt-1 font-serif text-xl font-medium text-[var(--website-primary)]">
                                    Get In Touch
                                </h2>
                            </div>

                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--website-background)] text-[var(--website-secondary)]">
                                <Heart size={16} />
                            </div>
                        </div>

                        <div className="mt-2 divide-y divide-[var(--website-border)]">
                            {contactDetails.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <div
                                        key={item.label}
                                        className="group flex items-start gap-3 py-4"
                                    >
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--website-background)] text-[var(--website-secondary)] transition group-hover:bg-[var(--website-primary)] group-hover:text-white">
                                            <Icon size={16} strokeWidth={1.7} />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[var(--website-muted)]">
                                                {item.label}
                                            </p>

                                            <p className="mt-1 break-words text-[11px] font-medium leading-5 text-[var(--website-text)]">
                                                {item.value}
                                            </p>

                                            {item.href && (
                                                <a
                                                    href={item.href}
                                                    target={
                                                        item.label === "Our Location"
                                                            ? "_blank"
                                                            : undefined
                                                    }
                                                    rel={
                                                        item.label === "Our Location"
                                                            ? "noopener noreferrer"
                                                            : undefined
                                                    }
                                                    className="mt-1 inline-flex items-center gap-1 text-[9px] font-semibold text-[var(--website-secondary)] transition hover:text-[var(--website-primary)]"
                                                >
                                                    {item.action}
                                                    <ArrowUpRight size={11} />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {alternatePhone && (
                            <div className="flex items-center gap-3 border-t border-[var(--website-border)] py-3">
                                <Phone
                                    size={14}
                                    className="text-[var(--website-secondary)]"
                                />
                                <div>
                                    <p className="text-[9px] text-[var(--website-muted)]">
                                        Alternate Phone
                                    </p>
                                    <a
                                        href={`tel:${alternatePhone.replace(/[^\d+]/g, "")}`}
                                        className="text-[11px] font-medium text-[var(--website-text)]"
                                    >
                                        {alternatePhone}
                                    </a>
                                </div>
                            </div>
                        )}

                        {settings.businessHours && (
                            <div className="flex items-start gap-3 border-t border-[var(--website-border)] py-3">
                                <Clock
                                    size={15}
                                    className="mt-0.5 text-[var(--website-secondary)]"
                                />
                                <div>
                                    <p className="text-[10px] font-semibold text-[var(--website-primary)]">
                                        Business Hours
                                    </p>
                                    <p className="mt-1 whitespace-pre-line text-[10px] leading-5 text-[var(--website-muted)]">
                                        {settings.businessHours}
                                    </p>
                                </div>
                            </div>
                        )}

                        {socialLinks.length > 0 && (
                            <div className="mt-2 border-t border-[var(--website-border)] pt-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="text-[11px] font-semibold text-[var(--website-primary)]">
                                            Follow Our Journey
                                        </p>
                                        <p className="mt-0.5 text-[9px] text-[var(--website-muted)]">
                                            Find us on social media
                                        </p>
                                    </div>

                                    <div className="flex gap-1.5">
                                        {socialLinks.map((social) => (
                                            <a
                                                key={social.name}
                                                href={normalizeSocialUrl(social.url)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label={social.name}
                                                title={social.name}
                                                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--website-border)] text-[var(--website-primary)] transition hover:border-[var(--website-primary)] hover:bg-[var(--website-primary)] hover:text-white"
                                            >
                                                <SocialIcon
                                                    name={social.name}
                                                    size={13}
                                                />
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="relative flex flex-col justify-between overflow-hidden bg-[var(--website-primary)] p-6 text-white sm:p-8">
                        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full border border-white/[0.08]" />
                        <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full border border-white/[0.08]" />

                        <div className="relative">
                            <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--website-accent)]/40 bg-white/[0.06] text-[var(--website-accent)]">
                                <Headphones size={18} />
                            </div>

                            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[var(--website-accent)]">
                                Personal Assistance
                            </p>

                            <h2 className="mt-3 max-w-xs font-serif text-2xl font-medium leading-snug sm:text-[28px]">
                                Thoughtful Service,
                                <br />
                                <span className="italic text-[var(--website-accent)]">
                                    Every Time.
                                </span>
                            </h2>

                            <p className="mt-3 max-w-xs text-[11px] leading-6 text-white/70">
                                From choosing the perfect gift to answering
                                your questions, we're always happy to make
                                your experience special.
                            </p>
                        </div>

                        <div className="relative mt-9">
                            <div className="border-t border-white/15 pt-5">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-[var(--website-accent)]">
                                        <Sparkles size={15} />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-semibold">
                                            We're Just A Message Away
                                        </p>
                                        <p className="mt-0.5 text-[9px] text-white/55">
                                            Let us help you find what you need.
                                        </p>
                                    </div>
                                </div>

                                {email ? (
                                    <a
                                        href={`mailto:${email}`}
                                        className="mt-5 flex items-center justify-between rounded-md bg-[var(--website-accent)] px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--website-primary)] transition hover:brightness-110"
                                    >
                                        <span>Get In Touch</span>
                                        <ArrowUpRight size={15} />
                                    </a>
                                ) : phone ? (
                                    <a
                                        href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                                        className="mt-5 flex items-center justify-between rounded-md bg-[var(--website-accent)] px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--website-primary)] transition hover:brightness-110"
                                    >
                                        <span>Call Our Team</span>
                                        <ArrowUpRight size={15} />
                                    </a>
                                ) : null}

                                <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4">
                                    <span className="text-[9px] uppercase tracking-[0.16em] text-white/55">
                                        Made With Care
                                    </span>
                                    <Heart
                                        size={13}
                                        className="text-[var(--website-accent)]"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-[9px] text-[var(--website-muted)]">
                    <span>Have a wonderful day</span>
                    <span className="text-[var(--website-secondary)]">•</span>
                    <span>We're always happy to hear from you</span>
                    <ChevronRight
                        size={11}
                        className="text-[var(--website-secondary)]"
                    />
                </div>
            </section>
        </main>
    );
}
