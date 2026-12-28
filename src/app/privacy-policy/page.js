
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
    ShieldCheck,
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
    Building2,
    FileCheck,
    BadgeCheck,
    Database,
    Clock,
    Trash2,
    Share2,
    Menu,
    X,
    Fingerprint,
    List,
    ArrowUpRight,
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
    const [activeSection, setActiveSection] = useState("interpretation");
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

            setTheme({
                primaryColor: settings.primaryColor || DEFAULT_THEME.primaryColor,
                secondaryColor: settings.secondaryColor || DEFAULT_THEME.secondaryColor,
                accentColor: settings.accentColor || DEFAULT_THEME.accentColor,
                backgroundColor: settings.backgroundColor || DEFAULT_THEME.backgroundColor,
                surfaceColor: settings.surfaceColor || DEFAULT_THEME.surfaceColor,
                textColor: settings.textColor || DEFAULT_THEME.textColor,
            });
        } catch (error) {
            console.error("Website colors loading error:", error);
        }
    };

    useEffect(() => {
        loadWebsiteColors();

        const handleWebsiteColorsUpdated = () => loadWebsiteColors();

        window.addEventListener("websiteColorsUpdated", handleWebsiteColorsUpdated);

        return () => {
            window.removeEventListener("websiteColorsUpdated", handleWebsiteColorsUpdated);
        };
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            let current = sections[0].id;

            sections.forEach((section) => {
                const element = document.getElementById(section.id);

                if (element && element.getBoundingClientRect().top <= 190) {
                    current = section.id;
                }
            });

            setActiveSection(current);
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const navigateToSection = (id) => {
        setActiveSection(id);
        setMobileMenuOpen(false);

        document.getElementById(id)?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    };

    const activeIndex = sections.findIndex(
        (section) => section.id === activeSection
    );

    const progress = ((activeIndex + 1) / sections.length) * 100;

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
                        className="font-semibold text-[var(--website-primary)] underline decoration-[var(--website-secondary)] underline-offset-4 hover:opacity-70"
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
                        className="font-semibold text-[var(--website-primary)] underline decoration-[var(--website-secondary)] underline-offset-4 hover:opacity-70"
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
            className="min-h-screen bg-[var(--website-background)] font-sans text-[var(--website-text)]"
            style={{
                "--website-primary": theme.primaryColor,
                "--website-secondary": theme.secondaryColor,
                "--website-accent": theme.accentColor,
                "--website-background": theme.backgroundColor,
                "--website-surface": theme.surfaceColor,
                "--website-text": theme.textColor,
            }}
        >
            <section className="relative isolate overflow-hidden bg-[var(--website-primary)] text-white">
                <div className="pointer-events-none absolute -right-28 -top-32 h-72 w-72 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -bottom-48 left-1/3 h-80 w-80 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute right-1/4 top-0 h-56 w-56 rounded-full bg-white/5 blur-3xl" />

                <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
                    <div className="max-w-2xl">
                        <div className="mb-3 flex items-center gap-3">
                            <span className="h-px w-8 bg-[var(--website-accent)]" />
                            <span className="text-[10px] font-bold uppercase tracking-[3px] text-[var(--website-accent)]">
                                Privacy Center
                            </span>
                            <ShieldCheck size={13} className="text-[var(--website-accent)]" />
                        </div>

                        <h1 className="font-serif text-[29px] font-medium leading-[1.15] tracking-tight sm:text-[37px] lg:text-[43px]">
                            Your Privacy,
                            <span className="mt-1 block font-normal italic text-[var(--website-accent)]">
                                Our Commitment.
                            </span>
                        </h1>

                        <p className="mt-3 max-w-xl text-[12px] leading-6 text-white/75 sm:text-[13px]">
                            At Tranzift, protecting your personal information
                            is an important responsibility. Explore how we
                            collect, use, manage and safeguard your data when
                            you interact with our website and services.
                        </p>

                        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2.5 text-[10px] font-semibold text-white/85 sm:text-[11px]">
                            <span className="flex items-center gap-1.5">
                                <CheckCircle2 size={14} className="text-[var(--website-accent)]" />
                                Data protection
                            </span>
                            <span className="flex items-center gap-1.5">
                                <ShieldCheck size={14} className="text-[var(--website-accent)]" />
                                Privacy commitment
                            </span>
                            <span className="flex items-center gap-1.5">
                                <LockKeyhole size={14} className="text-[var(--website-accent)]" />
                                Secure information
                            </span>
                        </div>

                        <div className="mt-6 grid max-w-md grid-cols-3 gap-3 border-t border-white/15 pt-5">
                            <div>
                                <p className="font-serif text-2xl font-semibold text-[var(--website-accent)]">
                                    {String(sections.length).padStart(2, "0")}
                                </p>
                                <p className="mt-1 text-[9px] text-white/65 sm:text-[10px]">
                                    Policy sections
                                </p>
                            </div>
                            <div>
                                <ShieldCheck size={19} className="text-[var(--website-accent)]" />
                                <p className="mt-2 text-[9px] text-white/65 sm:text-[10px]">
                                    Privacy protection
                                </p>
                            </div>
                            <div>
                                <Fingerprint size={19} className="text-[var(--website-accent)]" />
                                <p className="mt-2 text-[9px] text-white/65 sm:text-[10px]">
                                    Data security
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="border-b border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] bg-[var(--website-surface)]">
                <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 text-[11px] sm:px-6 lg:px-8">
                    <Link
                        href="/"
                        className="font-medium opacity-55 transition hover:text-[var(--website-primary)] hover:opacity-100"
                    >
                        Home
                    </Link>
                    <ChevronRight size={12} className="opacity-35" />
                    <span className="font-semibold text-[var(--website-primary)]">
                        Privacy Policy
                    </span>
                </div>
            </div>

            <section className="mx-auto max-w-7xl px-4 pt-7 sm:px-6 lg:px-8 lg:pt-8">
                <div className="grid gap-2.5 sm:grid-cols-3 sm:gap-3">
                    {[
                        {
                            icon: Database,
                            title: "Personal Data",
                            description: "How we collect and process your information.",
                        },
                        {
                            icon: LockKeyhole,
                            title: "Data Security",
                            description: "How we work to protect your information.",
                        },
                        {
                            icon: UserRound,
                            title: "Your Privacy Rights",
                            description: "Understand your rights and data choices.",
                        },
                    ].map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={index}
                                className="group flex items-start gap-3 rounded-xl border border-[color-mix(in_srgb,var(--website-secondary)_20%,white)] bg-[var(--website-surface)] p-3 transition duration-300 hover:-translate-y-0.5 hover:border-[var(--website-accent)] hover:shadow-sm"
                            >
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--website-secondary)_14%,var(--website-background))] text-[var(--website-secondary)] transition group-hover:bg-[var(--website-primary)] group-hover:text-white">
                                    <Icon size={17} strokeWidth={1.7} />
                                </div>
                                <div>
                                    <h3 className="text-[12px] font-bold text-[var(--website-primary)]">
                                        {item.title}
                                    </h3>
                                    <p className="mt-1 text-[11px] leading-5 opacity-60">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--website-secondary)_25%,white)] bg-[var(--website-surface)] p-4 sm:p-5">
                    <div className="pointer-events-none absolute -right-12 -top-20 h-48 w-48 rounded-full bg-[color-mix(in_srgb,var(--website-secondary)_10%,transparent)] blur-3xl" />

                    <div className="relative">
                        <div className="mb-3 flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--website-secondary)_15%,var(--website-background))] text-[var(--website-secondary)]">
                                <Building2 size={16} />
                            </div>
                            <span className="text-[9px] font-bold uppercase tracking-[2px] text-[var(--website-secondary)]">
                                Welcome to Tranzift
                            </span>
                        </div>

                        <h2 className="font-serif text-xl font-semibold tracking-tight text-[var(--website-primary)] sm:text-2xl">
                            About Our Privacy Policy
                        </h2>

                        <div className="mt-3 max-w-5xl space-y-2.5 text-[12px] leading-6 text-[var(--website-text)] opacity-75 sm:text-[13px]">
                            <p>
                                This Privacy Policy describes Our policies and
                                procedures on the collection, use and disclosure
                                of Your information when You use the Service
                                and tells You about Your privacy rights and
                                how the law protects You.
                            </p>
                            <p>
                                We use Your Personal Data to provide and improve
                                the Service. By using the Service, You agree
                                to the collection and use of information in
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

            <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8 lg:pb-12">
                <div className="mb-5">
                    <div className="mb-2 flex items-center gap-2">
                        <span className="h-px w-7 bg-[var(--website-secondary)]" />
                        <span className="text-[9px] font-bold uppercase tracking-[2px] text-[var(--website-secondary)]">
                            Privacy Information
                        </span>
                        <ShieldCheck size={12} className="text-[var(--website-secondary)]" />
                    </div>

                    <h2 className="font-serif text-xl font-semibold tracking-tight text-[var(--website-primary)] sm:text-2xl">
                        Understanding Your Privacy
                    </h2>

                    <p className="mt-1.5 text-[11px] leading-5 opacity-60 sm:text-[12px]">
                        Everything you need to know about how Tranzift handles
                        your personal information.
                    </p>
                </div>

                <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[245px_minmax(0,1fr)] lg:gap-6">
                    <aside className="h-fit lg:sticky lg:top-24">
                        <div className="overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--website-secondary)_20%,white)] bg-[var(--website-surface)] shadow-[0_3px_12px_rgba(81,35,45,0.04)]">
                            <div className="bg-[var(--website-primary)] px-3.5 py-3.5 text-white">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10">
                                            <List size={15} />
                                        </div>
                                        <div>
                                            <h3 className="text-[11px] font-bold">
                                                Table of Contents
                                            </h3>
                                            <p className="mt-0.5 text-[9px] text-white/60">
                                                Policy navigation
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                        className="rounded-md border border-white/15 p-1.5 text-white transition hover:bg-white/10 lg:hidden"
                                        aria-label="Toggle contents"
                                    >
                                        {mobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
                                    </button>
                                </div>

                                <div className="mt-3">
                                    <div className="mb-1.5 flex items-center justify-between text-[9px] font-medium text-white/65">
                                        <span>Reading progress</span>
                                        <span>
                                            {String(activeIndex + 1).padStart(2, "0")} / {String(sections.length).padStart(2, "0")}
                                        </span>
                                    </div>
                                    <div className="h-1 overflow-hidden rounded-full bg-white/15">
                                        <div
                                            className="h-full rounded-full bg-[var(--website-accent)] transition-all duration-300"
                                            style={{ width: `${progress}%` }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <nav className={`p-2 ${mobileMenuOpen ? "block" : "hidden lg:block"}`}>
                                <p className="mb-1.5 px-2 pt-1 text-[9px] font-bold uppercase tracking-[1.5px] opacity-40">
                                    Policy Sections
                                </p>

                                <div className="space-y-0.5">
                                    {sections.map((section, index) => {
                                        const active = activeSection === section.id;

                                        return (
                                            <button
                                                key={section.id}
                                                type="button"
                                                onClick={() => navigateToSection(section.id)}
                                                className={`group relative flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left transition ${
                                                    active
                                                        ? "bg-[color-mix(in_srgb,var(--website-secondary)_13%,var(--website-background))] text-[var(--website-primary)]"
                                                        : "text-[var(--website-text)] opacity-65 hover:bg-[var(--website-background)] hover:opacity-100"
                                                }`}
                                            >
                                                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[9px] font-bold ${
                                                    active
                                                        ? "bg-[var(--website-primary)] text-white"
                                                        : "bg-[var(--website-background)] opacity-70"
                                                }`}>
                                                    {String(index + 1).padStart(2, "0")}
                                                </span>

                                                <span className="min-w-0 flex-1 text-[10px] font-semibold leading-[1.45]">
                                                    {section.title}
                                                </span>

                                                <ChevronRight
                                                    size={12}
                                                    className={`shrink-0 ${active ? "text-[var(--website-secondary)]" : "opacity-30"}`}
                                                />
                                            </button>
                                        );
                                    })}
                                </div>
                            </nav>

                            <div className="border-t border-[color-mix(in_srgb,var(--website-text)_9%,transparent)] p-2.5">
                                <div className="flex items-start gap-2 rounded-lg bg-[var(--website-background)] p-2.5">
                                    <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[var(--website-secondary)]" />
                                    <div>
                                        <h4 className="text-[10px] font-bold text-[var(--website-primary)]">
                                            Your Privacy Matters
                                        </h4>
                                        <p className="mt-1 text-[9px] leading-4 opacity-60">
                                            We are committed to handling your information responsibly.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <a
                            href="mailto:support@tranzift.com"
                            className="mt-2.5 flex items-center justify-between rounded-xl border border-[color-mix(in_srgb,var(--website-secondary)_25%,white)] bg-[var(--website-surface)] px-3 py-2.5 transition hover:border-[var(--website-secondary)]"
                        >
                            <div className="flex items-center gap-2">
                                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--website-secondary)_13%,var(--website-background))] text-[var(--website-secondary)]">
                                    <Mail size={14} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-[var(--website-primary)]">
                                        Need help?
                                    </p>
                                    <p className="mt-0.5 text-[9px] opacity-55">
                                        Contact our support team
                                    </p>
                                </div>
                            </div>
                            <ArrowUpRight size={14} className="text-[var(--website-secondary)]" />
                        </a>
                    </aside>

                    <div className="min-w-0">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[color-mix(in_srgb,var(--website-secondary)_18%,white)] bg-[var(--website-surface)] px-3.5 py-3">
                            <div>
                                <p className="text-[9px] font-bold uppercase tracking-[1.5px] text-[var(--website-secondary)]">
                                    Official Document
                                </p>
                                <h3 className="mt-0.5 font-serif text-base font-semibold text-[var(--website-primary)]">
                                    Privacy Policy Details
                                </h3>
                            </div>
                            <div className="flex items-center gap-1.5 rounded-lg bg-[var(--website-background)] px-2.5 py-1.5 text-[9px] font-bold text-[var(--website-primary)]">
                                <FileCheck size={12} className="text-[var(--website-secondary)]" />
                                {sections.length} Sections
                            </div>
                        </div>

                        <div className="space-y-3">
                            {sections.map((section, index) => {
                                const Icon = section.icon;
                                const active = activeSection === section.id;

                                return (
                                    <article
                                        id={section.id}
                                        key={section.id}
                                        className={`scroll-mt-24 overflow-hidden rounded-xl border bg-[var(--website-surface)] transition duration-300 ${
                                            active
                                                ? "border-[color-mix(in_srgb,var(--website-secondary)_55%,transparent)] shadow-[0_4px_16px_rgba(81,35,45,0.05)]"
                                                : "border-[color-mix(in_srgb,var(--website-secondary)_18%,white)]"
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5 border-b border-[color-mix(in_srgb,var(--website-text)_8%,transparent)] px-3.5 py-3 sm:px-4">
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--website-secondary)_14%,var(--website-background))] text-[var(--website-secondary)]">
                                                <Icon size={16} strokeWidth={1.7} />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p className="mb-0.5 text-[8px] font-bold uppercase tracking-[1.5px] text-[var(--website-secondary)]">
                                                    Section {String(index + 1).padStart(2, "0")}
                                                </p>
                                                <h3 className="font-serif text-[15px] font-semibold leading-snug tracking-tight text-[var(--website-primary)] sm:text-base">
                                                    {section.title}
                                                </h3>
                                            </div>

                                            <span className="hidden font-serif text-lg font-semibold text-[color-mix(in_srgb,var(--website-secondary)_35%,transparent)] sm:block">
                                                {String(index + 1).padStart(2, "0")}
                                            </span>
                                        </div>

                                        <div className="px-3.5 py-4 sm:px-4 sm:py-5">
                                            <div className="space-y-2.5 text-[12px] font-normal leading-6 text-[var(--website-text)] opacity-75 sm:text-[13px]">
                                                {section.content?.map((paragraph, paragraphIndex) =>
                                                    renderParagraph(paragraph, paragraphIndex)
                                                )}
                                            </div>

                                            {section.bullets && (
                                                <div className="mt-4 space-y-1.5">
                                                    {section.bullets.map((item, bulletIndex) => (
                                                        <div
                                                            key={bulletIndex}
                                                            className="flex items-start gap-2 rounded-lg border border-[color-mix(in_srgb,var(--website-secondary)_12%,white)] bg-[var(--website-background)] px-2.5 py-2.5"
                                                        >
                                                            <CheckCircle2
                                                                size={13}
                                                                className="mt-1 shrink-0 text-[var(--website-secondary)]"
                                                                strokeWidth={2}
                                                            />
                                                            <p className="text-[11px] font-normal leading-5 text-[var(--website-text)] opacity-80 sm:text-[12px]">
                                                                {item}
                                                            </p>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {section.after && (
                                                <div className="mt-4 space-y-2.5 border-t border-[color-mix(in_srgb,var(--website-text)_9%,transparent)] pt-4 text-[12px] font-normal leading-6 text-[var(--website-text)] opacity-75 sm:text-[13px]">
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
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 pb-9 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-xl bg-[linear-gradient(115deg,var(--website-primary),var(--website-secondary))] p-5 text-white sm:p-6">
                    <div className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full border border-white/10" />
                    <div className="pointer-events-none absolute -bottom-32 right-1/3 h-56 w-56 rounded-full border border-white/10" />

                    <div className="relative flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
                        <div className="max-w-xl">
                            <div className="mb-2.5 flex items-center gap-2 text-[var(--website-accent)]">
                                <MessageCircle size={15} />
                                <span className="text-[9px] font-bold uppercase tracking-[2px]">
                                    Need Assistance?
                                </span>
                            </div>

                            <h2 className="font-serif text-xl font-semibold leading-tight tracking-tight sm:text-2xl">
                                Have Questions About Your Privacy?
                            </h2>

                            <p className="mt-2 text-[11px] leading-6 text-white/75 sm:text-[12px]">
                                If you have any questions or concerns about
                                this Privacy Policy or how we handle your
                                personal information, our support team is
                                ready to assist you.
                            </p>

                            <a
                                href="mailto:support@tranzift.com"
                                className="mt-2 inline-block text-[11px] font-semibold text-[var(--website-accent)] underline underline-offset-4"
                            >
                                support@tranzift.com
                            </a>
                        </div>

                        <Link
                            href="/contact"
                            className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--website-accent)] px-5 py-2.5 text-[10px] font-bold uppercase tracking-[1px] text-[var(--website-primary)] transition hover:-translate-y-0.5 hover:brightness-110"
                        >
                            Contact Us
                            <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                        </Link>
                    </div>
                </div>
            </section>

            <footer className="border-t border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] bg-[var(--website-surface)]">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2.5 px-4 py-5 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--website-primary)]">
                        <BadgeCheck size={15} className="text-[var(--website-secondary)]" />
                        Tranzift Privacy Information
                    </div>

                    <p className="text-[10px] opacity-55">
                        © 2026 Aashiya Technologies Private Limited. All rights reserved.
                    </p>
                </div>
            </footer>
        </main>
    );
}
