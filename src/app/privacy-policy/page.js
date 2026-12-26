
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
    ShieldCheck,
    FileText,
    UserRound,
    LockKeyhole,
    Globe,
    MessageCircle,
    ArrowRight,
    CheckCircle2,
    BookOpen,
    ChevronRight,
    Cookie,
    Mail,
    RefreshCw,
    AlertCircle,
    CalendarDays,
    Handshake,
    Building2,
    FileCheck,
    BadgeCheck,
    Database,
    Eye,
    Clock,
    Trash2,
    Share2,
    Smartphone,
    MapPin,
    Fingerprint,
    Scale,
} from "lucide-react";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const WEBSITE_COLORS_API = `${API_URL}/api/website-colors`;

const DEFAULT_THEME = {
    primaryColor: "#51232D",
    secondaryColor: "#B89559",
    accentColor: "#DCC18F",
    backgroundColor: "#F8F5EF",
    surfaceColor: "#FFFFFF",
    textColor: "#35151D",
};

const sections = [
    {
        id: "interpretation",
        title: "Interpretation and Definitions",
        icon: BookOpen,
        content: [
            "The words of which the initial letter is capitalized have meanings defined under the following conditions. The following definitions shall have the same meaning regardless of whether they appear in singular or plural.",
            "For the purposes of this Privacy Policy, the following definitions apply:",
        ],
        bullets: [
            "Account: A unique account created for You to access our Service or parts of our Service.",
            "Affiliate: An entity that controls, is controlled by or is under common control with a party.",
            "Company: Refers to Tranzift, Plot No. 600, G/F, Metro Pillar No. 531, Near Union Bank, Mundka, New Delhi - 110041.",
            "Cookies: Small files placed on Your computer, mobile device or other device by a website.",
            "Country: Refers to Delhi, India.",
            "Device: Any device that can access the Service, such as a computer, cellphone or digital tablet.",
            "Personal Data: Any information that relates to an identified or identifiable individual.",
            "Service: Refers to the Tranzift website and services.",
            "Service Provider: Any natural or legal person who processes data on behalf of the Company.",
            "Usage Data: Data collected automatically through the use of the Service or its infrastructure.",
            "Website: Refers to Tranzift, accessible from https://tranzift.com/.",
            "You: The individual accessing or using the Service, or the legal entity on whose behalf it is being used.",
        ],
    },
    {
        id: "data-collection",
        title: "Collecting and Using Your Personal Data",
        icon: Database,
        content: [
            "While using our Service, we may ask You to provide certain personally identifiable information that can be used to contact or identify You.",
            "Personal information may include, but is not limited to, the following:",
        ],
        bullets: [
            "Email address.",
            "First name and last name.",
            "Phone number.",
            "Address, State, Province, ZIP/Postal code and City.",
            "Usage Data.",
        ],
        after: [
            "Usage Data is collected automatically when using the Service. It may include information such as Your Device's Internet Protocol address, browser type, browser version, pages visited, time and date of Your visit, time spent on pages, unique device identifiers and other diagnostic data.",
            "When You access the Service through a mobile device, we may collect information about the type of mobile device, its unique ID, IP address, operating system and mobile browser.",
            "We may also collect information that Your browser sends whenever You visit our Service or when You access the Service through a mobile device.",
        ],
    },
    {
        id: "cookies",
        title: "Tracking Technologies and Cookies",
        icon: Cookie,
        content: [
            "We use Cookies and similar tracking technologies to track activity on our Service and store certain information. These technologies help us improve and analyze our Service.",
            "The technologies we use may include Cookies or Browser Cookies and Web Beacons.",
            "A cookie is a small file placed on Your Device. You can instruct Your browser to refuse all Cookies or to indicate when a Cookie is being sent. However, if You do not accept Cookies, You may not be able to use some parts of our Service.",
            "Certain sections of our Service and our emails may contain small electronic files known as web beacons that help us measure website activity, email engagement and related statistics.",
            "Cookies can be Persistent or Session Cookies. Persistent Cookies remain on Your personal computer or mobile device when You go offline, while Session Cookies are deleted as soon as You close Your web browser.",
        ],
        bullets: [
            "Necessary / Essential Cookies: Session Cookies administered by Us. These cookies are essential for website functionality, authentication and account security.",
            "Cookies Policy / Notice Acceptance Cookies: Persistent Cookies administered by Us to identify whether users have accepted the use of cookies on the Website.",
            "Functionality Cookies: Persistent Cookies administered by Us to remember choices such as login details or language preferences.",
        ],
    },
    {
        id: "data-usage",
        title: "Use of Your Personal Data",
        icon: UserRound,
        content: [
            "The Company may use Personal Data for the following purposes:",
        ],
        bullets: [
            "To provide and maintain our Service, including monitoring the usage of our Service.",
            "To manage Your Account and provide access to different functionalities available to registered users.",
            "For the performance of a contract, including the development, compliance and undertaking of purchase contracts for products, items or services purchased through the Service.",
            "To contact You by email, telephone calls, SMS or other equivalent forms of electronic communication regarding updates and service-related information.",
            "To provide You with news, special offers and general information about goods, services and events which we offer, unless You have opted not to receive such information.",
            "To manage Your requests and customer support enquiries.",
            "For business transfers, including mergers, restructuring, reorganization, dissolution or sale or transfer of business assets.",
            "For other purposes, such as data analysis, identifying usage trends, determining promotional effectiveness and improving our Service and user experience.",
        ],
    },
    {
        id: "data-sharing",
        title: "Sharing of Your Personal Data",
        icon: Share2,
        content: [
            "We may share Your personal information in the following situations:",
        ],
        bullets: [
            "With Service Providers: We may share Your personal information with Service Providers to monitor and analyze the use of our Service or to contact You.",
            "For Business Transfers: We may share or transfer Your personal information in connection with a merger, sale of Company assets, financing or acquisition of all or a portion of our business.",
            "With Affiliates: We may share Your information with our affiliates, including our parent company, subsidiaries, joint venture partners or other companies under common control.",
            "With Business Partners: We may share Your information with our business partners to offer You certain products, services or promotions.",
            "With Other Users: When You share personal information or interact in public areas with other users, such information may be viewed by all users and publicly distributed.",
            "With Your Consent: We may disclose Your personal information for any other purpose with Your consent.",
        ],
    },
    {
        id: "data-retention",
        title: "Retention and Transfer of Your Personal Data",
        icon: Clock,
        content: [
            "The Company will retain Your Personal Data only for as long as is necessary for the purposes set out in this Privacy Policy.",
            "We will retain and use Your Personal Data to the extent necessary to comply with our legal obligations, resolve disputes and enforce our legal agreements and policies.",
            "The Company will also retain Usage Data for internal analysis purposes. Usage Data is generally retained for a shorter period, except when it is used to strengthen security, improve the functionality of our Service or when we are legally obligated to retain it for longer periods.",
        ],
        after: [
            "Your information, including Personal Data, may be processed at the Company's operating offices and in other locations where the parties involved in processing are situated. This means that information may be transferred to computers located outside Your state, province or country.",
            "Your consent to this Privacy Policy followed by Your submission of such information represents Your agreement to that transfer.",
            "The Company will take all steps reasonably necessary to ensure that Your data is treated securely and in accordance with this Privacy Policy. No transfer of Your Personal Data will take place to an organization or country unless adequate controls are in place.",
        ],
    },
    {
        id: "data-rights",
        title: "Delete Your Personal Data",
        icon: Trash2,
        content: [
            "You have the right to delete or request that we assist in deleting the Personal Data that we have collected about You.",
            "Our Service may give You the ability to delete certain information about You from within the Service.",
            "You may update, amend or delete Your information at any time by signing in to Your Account and visiting the account settings section that allows You to manage Your personal information.",
            "You may also contact Us to request access to, correct or delete any personal information that You have provided to Us.",
            "Please note, however, that we may need to retain certain information when we have a legal obligation or lawful basis to do so.",
        ],
        after: [
            "Disclosure of Your Personal Data may occur in connection with business transactions, legal requirements or valid requests from public authorities such as a court or government agency.",
            "The Company may disclose Your Personal Data where necessary to comply with legal obligations, protect Company rights or property, prevent wrongdoing, protect personal safety or protect against legal liability.",
        ],
    },
    {
        id: "security",
        title: "Security of Your Personal Data",
        icon: LockKeyhole,
        content: [
            "The security of Your Personal Data is important to Us. We strive to use appropriate measures to protect Your information.",
            "However, remember that no method of transmission over the Internet or method of electronic storage is 100% secure. While we strive to use commercially acceptable means to protect Your Personal Data, we cannot guarantee its absolute security.",
        ],
    },
    {
        id: "children",
        title: "Children's Privacy",
        icon: UserRound,
        content: [
            "Our Service does not address anyone under the age of 13. We do not knowingly collect personally identifiable information from anyone under the age of 13.",
            "If You are a parent or guardian and You are aware that Your child has provided Us with Personal Data, please contact Us.",
            "If we become aware that we have collected Personal Data from anyone under the age of 13 without verification of parental consent, we take steps to remove that information from our servers.",
            "If we need to rely on consent as a legal basis for processing Your information and Your country requires consent from a parent, we may require Your parent's consent before we collect and use that information.",
        ],
    },
    {
        id: "external-links",
        title: "Links to Other Websites",
        icon: Globe,
        content: [
            "Our Service may contain links to other websites that are not operated by Us. If You click on a third-party link, You will be directed to that third party's site.",
            "We strongly advise You to review the Privacy Policy of every site You visit.",
            "We have no control over and assume no responsibility for the content, privacy policies or practices of any third-party sites or services.",
        ],
    },
    {
        id: "policy-changes",
        title: "Changes to This Privacy Policy",
        icon: RefreshCw,
        content: [
            "We may update Our Privacy Policy from time to time. We will notify You of any changes by posting the new Privacy Policy on this page.",
            "We will let You know via email and/or a prominent notice on our Service, prior to the change becoming effective, and update the Last Updated date at the top of this Privacy Policy.",
            "You are advised to review this Privacy Policy periodically for any changes. Changes to this Privacy Policy are effective when they are posted on this page.",
        ],
    },
    {
        id: "contact-information",
        title: "Contact Us",
        icon: Mail,
        content: [
            "If you have any questions or concerns about this Privacy Policy, You can contact us using the following details:",
        ],
        bullets: [
            "Email: support@tranzift.com",
            "Address: Plot No. 600, G/F, Metro Pillar No. 531, Near Union Bank, Mundka, New Delhi - 110041.",
            "Website: https://tranzift.com/",
        ],
    },
];

const fullWidthSections = [
    "interpretation",
    "data-collection",
    "cookies",
    "data-usage",
    "data-sharing",
    "data-retention",
    "data-rights",
    "contact-information",
];

function getThemeSettings(result) {
    return (
        result?.data?.settings ||
        result?.data?.websiteColors ||
        result?.settings ||
        result?.websiteColors ||
        result?.data ||
        result ||
        {}
    );
}

export default function PrivacyPolicy() {
    const [theme, setTheme] = useState(DEFAULT_THEME);

    const loadWebsiteColors = async () => {
        try {
            const response = await fetch(WEBSITE_COLORS_API, {
                method: "GET",
                headers: { Accept: "application/json" },
                cache: "no-store",
            });

            if (!response.ok) {
                throw new Error("Unable to load website colors.");
            }

            const result = await response.json();
            const settings = getThemeSettings(result);

            const updatedTheme = {
                primaryColor: settings.primaryColor || DEFAULT_THEME.primaryColor,
                secondaryColor: settings.secondaryColor || DEFAULT_THEME.secondaryColor,
                accentColor: settings.accentColor || DEFAULT_THEME.accentColor,
                backgroundColor: settings.backgroundColor || DEFAULT_THEME.backgroundColor,
                surfaceColor: settings.surfaceColor || DEFAULT_THEME.surfaceColor,
                textColor: settings.textColor || DEFAULT_THEME.textColor,
            };

            setTheme(updatedTheme);

            const root = document.documentElement;

            root.style.setProperty("--website-primary", updatedTheme.primaryColor);
            root.style.setProperty("--website-secondary", updatedTheme.secondaryColor);
            root.style.setProperty("--website-accent", updatedTheme.accentColor);
            root.style.setProperty("--website-background", updatedTheme.backgroundColor);
            root.style.setProperty("--website-surface", updatedTheme.surfaceColor);
            root.style.setProperty("--website-text", updatedTheme.textColor);
        } catch (error) {
            console.error("Website colors loading error:", error);
        }
    };

    useEffect(() => {
        loadWebsiteColors();

        const handleWebsiteColorsUpdated = () => {
            loadWebsiteColors();
        };

        window.addEventListener(
            "websiteColorsUpdated",
            handleWebsiteColorsUpdated
        );

        return () => {
            window.removeEventListener(
                "websiteColorsUpdated",
                handleWebsiteColorsUpdated
            );
        };
    }, []);

    const renderParagraph = (paragraph, index) => {
        const email = "support@tranzift.com";
        const website = "https://tranzift.com/";

        if (paragraph.includes(email)) {
            const parts = paragraph.split(email);

            return (
                <p key={index}>
                    {parts[0]}
                    <a
                        href={`mailto:${email}`}
                        className="font-semibold text-[var(--website-primary)] underline decoration-[var(--website-secondary)] underline-offset-4 transition hover:opacity-70"
                    >
                        {email}
                    </a>
                    {parts[1]}
                </p>
            );
        }

        if (paragraph.includes(website)) {
            const parts = paragraph.split(website);

            return (
                <p key={index}>
                    {parts[0]}
                    <a
                        href={website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[var(--website-primary)] underline decoration-[var(--website-secondary)] underline-offset-4"
                    >
                        {website}
                    </a>
                    {parts[1]}
                </p>
            );
        }

        return <p key={index}>{paragraph}</p>;
    };

    return (
        <main
            className="min-h-screen bg-[var(--website-background)] text-[var(--website-text)]"
            style={{
                "--website-primary": theme.primaryColor,
                "--website-secondary": theme.secondaryColor,
                "--website-accent": theme.accentColor,
                "--website-background": theme.backgroundColor,
                "--website-surface": theme.surfaceColor,
                "--website-text": theme.textColor,
            }}
        >
            {/* Hero */}
            <section className="relative isolate overflow-hidden bg-[var(--website-primary)] text-white">
                <div className="pointer-events-none absolute -right-24 -top-36 h-96 w-96 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -bottom-52 right-1/3 h-[28rem] w-[28rem] rounded-full border border-white/10" />
                <div className="pointer-events-none absolute left-1/3 top-0 h-72 w-72 rounded-full bg-white/5 blur-3xl" />

                <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[1.2fr_0.8fr] lg:px-8 lg:py-20">
                    <div>
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2">
                            <ShieldCheck size={15} className="text-[var(--website-accent)]" />
                            <span className="text-[10px] font-bold uppercase tracking-[2px] text-white/90">
                                Privacy Center
                            </span>
                        </div>

                        <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                            Privacy{" "}
                            <span className="text-[var(--website-accent)]">
                                Policy
                            </span>
                        </h1>

                        <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
                            At Tranzift, your privacy matters. Learn how we
                            collect, use, protect and manage your personal
                            information when you use our website and services.
                        </p>

                        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-white/85">
                            <span className="flex items-center gap-2">
                                <CheckCircle2 size={16} className="text-[var(--website-accent)]" />
                                Data protection
                            </span>
                            <span className="flex items-center gap-2">
                                <ShieldCheck size={16} className="text-[var(--website-accent)]" />
                                Privacy commitment
                            </span>
                            <span className="flex items-center gap-2">
                                <LockKeyhole size={16} className="text-[var(--website-accent)]" />
                                Secure information
                            </span>
                        </div>
                    </div>

                    <div className="relative mx-auto flex w-full max-w-sm items-center justify-center lg:justify-end">
                        <div className="absolute h-64 w-64 rounded-full bg-white/10 blur-3xl" />

                        <div className="relative w-full rounded-3xl border border-white/15 bg-white/10 p-7 shadow-2xl backdrop-blur-sm">
                            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl border border-white/20 bg-white/10 text-[var(--website-accent)]">
                                <ShieldCheck size={48} strokeWidth={1.4} />
                            </div>

                            <div className="mt-6 text-center">
                                <p className="text-lg font-bold text-white">
                                    Your Privacy Matters
                                </p>
                                <p className="mt-2 text-xs leading-6 text-white/70">
                                    Understand how your information is
                                    collected, processed and protected.
                                </p>
                            </div>

                            <div className="mt-6 grid grid-cols-2 gap-3">
                                <div className="rounded-xl border border-white/10 bg-white/10 p-3 text-center">
                                    <p className="text-2xl font-extrabold text-[var(--website-accent)]">
                                        {String(sections.length).padStart(2, "0")}
                                    </p>
                                    <p className="mt-1 text-[9px] font-semibold uppercase tracking-wider text-white/70">
                                        Privacy sections
                                    </p>
                                </div>

                                <div className="rounded-xl border border-white/10 bg-white/10 p-3 text-center">
                                    <LockKeyhole className="mx-auto text-[var(--website-accent)]" size={23} />
                                    <p className="mt-1 text-[9px] font-semibold uppercase tracking-wider text-white/70">
                                        Data security
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Breadcrumb */}
            <div className="border-b border-[color-mix(in_srgb,var(--website-text)_12%,transparent)] bg-[var(--website-surface)]">
                <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3.5 text-[11px] sm:px-6 lg:px-8">
                    <Link
                        href="/"
                        className="font-medium opacity-60 transition hover:text-[var(--website-primary)] hover:opacity-100"
                    >
                        Home
                    </Link>

                    <ChevronRight size={13} className="opacity-40" />

                    <span className="font-semibold text-[var(--website-primary)]">
                        Privacy Policy
                    </span>
                </div>
            </div>

            {/* Quick Information */}
            <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="flex items-center gap-3 rounded-xl border border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] bg-[var(--website-surface)] p-4 shadow-sm">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--website-secondary)_15%,var(--website-background))] text-[var(--website-secondary)]">
                            <Database size={21} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-[var(--website-primary)]">
                                Personal Data
                            </p>
                            <p className="mt-1 text-[10px] opacity-60">
                                How we handle your information
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-xl border border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] bg-[var(--website-surface)] p-4 shadow-sm">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--website-secondary)_15%,var(--website-background))] text-[var(--website-secondary)]">
                            <LockKeyhole size={21} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-[var(--website-primary)]">
                                Data Security
                            </p>
                            <p className="mt-1 text-[10px] opacity-60">
                                Protecting your information
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-xl border border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] bg-[var(--website-surface)] p-4 shadow-sm">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--website-secondary)_15%,var(--website-background))] text-[var(--website-secondary)]">
                            <UserRound size={21} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-[var(--website-primary)]">
                                Your Privacy Rights
                            </p>
                            <p className="mt-1 text-[10px] opacity-60">
                                Access and manage your data
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Introduction */}
            <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--website-secondary)_25%,transparent)] bg-[var(--website-surface)] p-5 shadow-sm sm:p-8">
                    <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-[color-mix(in_srgb,var(--website-secondary)_10%,transparent)] blur-3xl" />

                    <div className="relative">
                        <div className="mb-4 flex items-center gap-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--website-secondary)_15%,var(--website-background))] text-[var(--website-secondary)]">
                                <Building2 size={18} />
                            </div>

                            <span className="text-[10px] font-bold uppercase tracking-[2px] text-[var(--website-secondary)]">
                                Welcome to Tranzift
                            </span>
                        </div>

                        <h2 className="text-2xl font-extrabold tracking-tight text-[var(--website-primary)] sm:text-3xl">
                            About Our Privacy Policy
                        </h2>

                        <div className="mt-5 max-w-5xl space-y-4 text-[12px] leading-7 opacity-75 sm:text-[13px]">
                            <p>
                                This Privacy Policy describes Our policies and
                                procedures on the collection, use and disclosure
                                of Your information when You use the Service
                                and tells You about Your privacy rights and
                                how the law protects You.
                            </p>

                            <p>
                                We use Your Personal Data to provide and improve
                                the Service. By using the Service, You agree to
                                the collection and use of information in
                                accordance with this Privacy Policy.
                            </p>

                            <p>
                                This policy applies to information collected
                                through the Tranzift website, services and
                                related interactions.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Privacy Sections */}
            <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
                <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[2px] text-[var(--website-secondary)]">
                            <ShieldCheck size={15} />
                            Privacy Information
                        </div>

                        <h2 className="text-2xl font-extrabold tracking-tight text-[var(--website-primary)] sm:text-3xl">
                            How We Protect Your Information
                        </h2>

                        <p className="mt-2 text-xs opacity-60">
                            Review our privacy practices and information policies.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 self-start rounded-full border border-[color-mix(in_srgb,var(--website-secondary)_25%,transparent)] bg-[color-mix(in_srgb,var(--website-secondary)_10%,var(--website-surface))] px-3 py-2 text-[10px] font-semibold text-[var(--website-primary)] sm:self-auto">
                        <FileCheck size={14} className="text-[var(--website-secondary)]" />
                        {sections.length} Sections Included
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {sections.map((section, index) => {
                        const Icon = section.icon;
                        const isFullWidth = fullWidthSections.includes(section.id);

                        return (
                            <article
                                id={section.id}
                                key={section.id}
                                className={`group scroll-mt-24 overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] bg-[var(--website-surface)] shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--website-secondary)_45%,transparent)] hover:shadow-md ${
                                    isFullWidth ? "md:col-span-2" : ""
                                }`}
                            >
                                <div className="h-1 w-full bg-[linear-gradient(90deg,var(--website-primary),var(--website-secondary),var(--website-accent))]" />

                                <div className="p-5 sm:p-6">
                                    <div className="mb-4 flex items-center gap-3">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--website-secondary)_14%,var(--website-background))] text-[var(--website-secondary)] transition group-hover:bg-[var(--website-primary)] group-hover:text-white">
                                            <Icon size={20} />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="mb-1 text-[9px] font-bold uppercase tracking-[1.5px] text-[var(--website-secondary)]">
                                                Section {String(index + 1).padStart(2, "0")}
                                            </p>

                                            <h3 className="text-sm font-bold leading-snug text-[var(--website-primary)] sm:text-base">
                                                {section.title}
                                            </h3>
                                        </div>

                                        <span className="hidden text-2xl font-extrabold text-[color-mix(in_srgb,var(--website-secondary)_20%,transparent)] sm:block">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>
                                    </div>

                                    <div className={`space-y-3 text-[11px] leading-7 opacity-75 sm:text-xs ${
                                        isFullWidth ? "md:columns-2 md:gap-8" : ""
                                    }`}>
                                        {section.content?.map((paragraph, paragraphIndex) =>
                                            renderParagraph(paragraph, paragraphIndex)
                                        )}
                                    </div>

                                    {section.bullets && (
                                        <ul className={`mt-4 grid grid-cols-1 gap-2.5 ${
                                            isFullWidth ? "sm:grid-cols-2" : ""
                                        }`}>
                                            {section.bullets.map((item, bulletIndex) => (
                                                <li
                                                    key={bulletIndex}
                                                    className="flex items-start gap-2.5 rounded-lg bg-[var(--website-background)] p-3 text-[11px] leading-5"
                                                >
                                                    <CheckCircle2
                                                        size={15}
                                                        className="mt-0.5 shrink-0 text-[var(--website-secondary)]"
                                                    />
                                                    <span className="opacity-80">
                                                        {item}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}

                                    {section.after && (
                                        <div className="mt-4 space-y-3 border-t border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] pt-4 text-[11px] leading-7 opacity-75 sm:text-xs">
                                            {section.after.map((paragraph, paragraphIndex) =>
                                                renderParagraph(paragraph, paragraphIndex)
                                            )}
                                        </div>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>

            {/* Contact CTA */}
            <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-2xl bg-[linear-gradient(115deg,var(--website-primary),var(--website-secondary))] p-6 text-white shadow-lg sm:p-9">
                    <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-white/10" />
                    <div className="pointer-events-none absolute -bottom-28 right-1/3 h-64 w-64 rounded-full border border-white/10" />

                    <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                        <div className="max-w-xl">
                            <div className="mb-3 flex items-center gap-2 text-[var(--website-accent)]">
                                <MessageCircle size={19} />
                                <span className="text-[10px] font-bold uppercase tracking-[2px]">
                                    Need Assistance?
                                </span>
                            </div>

                            <h2 className="text-2xl font-extrabold sm:text-3xl">
                                Have Questions About Your Privacy?
                            </h2>

                            <p className="mt-3 text-xs leading-6 text-white/75 sm:text-sm">
                                If you have any questions or concerns about
                                this Privacy Policy or how we handle your
                                personal information, our support team is
                                ready to assist you.
                            </p>

                            <a
                                href="mailto:support@tranzift.com"
                                className="mt-3 inline-block text-xs font-semibold text-[var(--website-accent)] underline underline-offset-4"
                            >
                                support@tranzift.com
                            </a>
                        </div>

                        <Link
                            href="/contact"
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--website-accent)] px-6 py-3.5 text-xs font-bold text-[var(--website-primary)] shadow-sm transition hover:brightness-110"
                        >
                            Contact Us
                            <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer Note */}
            <div className="border-t border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] bg-[var(--website-surface)]">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
                    <div className="flex items-center gap-2 text-[10px] opacity-60">
                        <BadgeCheck size={14} className="text-[var(--website-secondary)]" />
                        Tranzift Privacy Information
                    </div>

                    <p className="text-[10px] opacity-50">
                        © {new Date().getFullYear()} Aashiya Technologies Private Limited. All rights reserved.
                    </p>
                </div>
            </div>
        </main>
    );
}
