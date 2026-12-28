"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
    ShieldCheck,
    FileText,
    UserRound,
    CreditCard,
    Scale,
    LockKeyhole,
    Globe,
    MessageCircle,
    ArrowRight,
    CheckCircle2,
    BookOpen,
    ChevronRight,
    Cookie,
    Copyright,
    Link2,
    Mail,
    RefreshCw,
    AlertCircle,
    CalendarDays,
    Handshake,
    Building2,
    Landmark,
    FileCheck,
    BadgeCheck,
    List,
    Menu,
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
        id: "user-registration",
        title: "User Registration",
        icon: UserRound,
        content: [
            "To access certain features or services on our Website, you may be required to register for an account. You agree to provide accurate, current, and complete information during the registration process and update this information as needed.",
            "You are responsible for maintaining the confidentiality of your account information, including your username and password, and for all activities that occur under your account.",
        ],
    },
    {
        id: "services-offered",
        title: "Services Offered",
        icon: Globe,
        content: [
            "The Website provides a platform for users to recharge mobile phones and make utility bill payments. The availability of specific services may vary based on your location and the partners we work with.",
            "We reserve the right to modify or discontinue any part of our services without prior notice.",
        ],
    },
    {
        id: "payments",
        title: "Payments and Fees",
        icon: CreditCard,
        content: [
            "Payment for services on our Website may be subject to fees or charges. You agree to pay all fees and charges associated with your use of our services in accordance with the pricing and payment terms provided.",
            "We may use third-party payment processors to handle payments. Your use of such processors is subject to their terms and policies.",
        ],
    },
    {
        id: "user-conduct",
        title: "User Conduct",
        icon: ShieldCheck,
        content: [
            "You agree not to use the Website for any unlawful or prohibited purposes.",
            "You agree not to engage in any conduct that disrupts or interferes with the proper functioning of the Website.",
        ],
    },
    {
        id: "privacy",
        title: "Privacy",
        icon: LockKeyhole,
        content: [
            "Your use of the Website is also governed by our Privacy Policy. By using the Website, you consent to the collection and use of your information as described in the Privacy Policy.",
        ],
    },
    {
        id: "intellectual-property",
        title: "Intellectual Property",
        icon: Copyright,
        content: [
            "The content and materials on the Website, including but not limited to text, graphics, logos, and images, are protected by intellectual property laws and are the property of Aashiya Technologies Private Limited or its licensors.",
            "You may not reproduce, distribute, modify, or otherwise use any content from the Website without the express written consent of Aashiya Technologies Private Limited.",
        ],
    },
    {
        id: "liability",
        title: "Liability and Disclaimer",
        icon: AlertCircle,
        content: [
            'The Website is provided on an "as-is" and "as-available" basis, without any warranties of any kind, either express or implied. We do not guarantee the accuracy, completeness, or reliability of any information on the Website.',
            "To the fullest extent permitted by law, Aashiya Technologies Private Limited and its affiliates shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly, or any loss of data, use, goodwill, or other intangible losses.",
        ],
    },
    {
        id: "termination",
        title: "Termination",
        icon: RefreshCw,
        content: [
            "We reserve the right to terminate or suspend your account and access to the Website at our discretion, without notice and for any reason.",
        ],
    },
    {
        id: "changes",
        title: "Changes to Terms and Conditions",
        icon: FileText,
        content: [
            "We may update these Terms and Conditions from time to time. Your continued use of the Website after any changes shall constitute your consent to such changes.",
            "We reserve the right to modify our Terms and Conditions at any time and may provide a notice period for users to review and accept the changes.",
        ],
    },
    {
        id: "contact-information",
        title: "Contact Information",
        icon: Mail,
        content: [
            "If you have any questions or concerns about these Terms and Conditions, please contact us at support@tranzift.com.",
        ],
    },
    {
        id: "cancellation",
        title: "Cancellation and Refund Policy",
        icon: CreditCard,
        content: [
            "Please refer to our separate Cancellation and Refund Policy for detailed information regarding cancellations and refunds for recharges and bill payments.",
        ],
    },
    {
        id: "account-suspension",
        title: "Account Termination and Suspension",
        icon: UserRound,
        content: [
            "We may terminate or suspend user accounts in circumstances including violations of these Terms, fraudulent activities, or misuse of the platform.",
        ],
    },
    {
        id: "responsibilities",
        title: "User Responsibilities",
        icon: CheckCircle2,
        content: [
            "Users are responsible for providing accurate information, following our policies, and complying with all applicable laws and regulations while using our services.",
        ],
    },
    {
        id: "disputes",
        title: "Dispute Resolution",
        icon: Scale,
        content: [
            "Disputes between users and our platform will be handled in accordance with applicable laws and the dispute resolution procedures available to the parties.",
        ],
    },
    {
        id: "feedback",
        title: "User Feedback and Reviews",
        icon: MessageCircle,
        content: [
            "User-generated content, such as reviews and comments, may be moderated or removed by us where considered inappropriate or inconsistent with these Terms and Conditions.",
        ],
    },
    {
        id: "security",
        title: "Security Measures",
        icon: LockKeyhole,
        content: [
            "We take appropriate measures to protect user information and transactions, including measures relating to data protection and fraud prevention.",
        ],
    },
    {
        id: "communications",
        title: "User Communications",
        icon: Mail,
        content: [
            "We may communicate with users through email notifications, newsletters, service announcements, and updates about our services.",
        ],
    },
    {
        id: "governing-law",
        title: "Governing Law",
        icon: Scale,
        content: [
            "These Terms and Conditions shall be governed by applicable laws. Any legal disputes shall be subject to the jurisdiction of the competent courts.",
        ],
    },
    {
        id: "indemnification",
        title: "Indemnification",
        icon: Handshake,
        content: [
            "Users agree to indemnify and hold our company harmless from claims, losses, or damages arising from their use of our services or violation of these Terms and Conditions.",
        ],
    },
    {
        id: "entire-agreement",
        title: "Entire Agreement",
        icon: BookOpen,
        content: [
            "These Terms and Conditions constitute the entire agreement between the user and our company and supersede any prior agreements or understandings relating to the use of our Website.",
        ],
    },
    {
        id: "severability",
        title: "Severability",
        icon: FileText,
        content: [
            "If any part of these Terms and Conditions is found to be invalid or unenforceable, the remaining provisions shall continue in full force and effect.",
        ],
    },
    {
        id: "effective-date",
        title: "Effective Date",
        icon: CalendarDays,
        content: [
            "These Terms and Conditions are effective from the date they are published on our Website and may be updated or revised from time to time.",
        ],
    },
    {
        id: "cookies",
        title: "Cookies",
        icon: Cookie,
        content: [
            "We employ the use of cookies. By accessing Tranzift, you agree to the use of cookies in accordance with Tranzift's Privacy Policy.",
            "Most interactive websites use cookies to retrieve user details for each visit. Cookies are used by our website to enable the functionality of certain areas and make it easier for people visiting our website. Some of our affiliate and advertising partners may also use cookies.",
        ],
    },
    {
        id: "license",
        title: "License",
        icon: Copyright,
        content: [
            "Unless otherwise stated, Tranzift and/or its licensors own the intellectual property rights for all material on Tranzift. All intellectual property rights are reserved. You may access this material from Tranzift for your own personal use, subject to the restrictions set out in these Terms and Conditions.",
        ],
        bullets: [
            "Republish material from Tranzift.",
            "Sell, rent or sub-license material from Tranzift.",
            "Reproduce, duplicate or copy material from Tranzift.",
            "Redistribute content from Tranzift.",
        ],
    },
    {
        id: "comments",
        title: "Comments and User-Generated Content",
        icon: MessageCircle,
        content: [
            "Parts of this website offer an opportunity for users to post and exchange opinions and information in certain areas of the website. Tranzift does not filter, edit, publish or review Comments prior to their presence on the website.",
            "Comments do not reflect the views and opinions of Tranzift, its agents and/or affiliates. Comments reflect the views and opinions of the person who posts them. To the extent permitted by applicable laws, Tranzift shall not be liable for the Comments or for any liability, damages or expenses caused as a result of their use or appearance on this website.",
            "Tranzift reserves the right to monitor all Comments and to remove any Comments which can be considered inappropriate, offensive or cause a breach of these Terms and Conditions.",
            "You warrant and represent that you are entitled to post the Comments, that they do not infringe any third-party intellectual property rights, that they do not contain unlawful or offensive material, and that they will not be used to promote unlawful activity.",
            "You hereby grant Tranzift a non-exclusive license to use, reproduce, edit and authorize others to use, reproduce and edit any of your Comments in any and all forms, formats or media.",
        ],
    },
    {
        id: "hyperlinking",
        title: "Hyperlinking to Our Content",
        icon: Link2,
        content: [
            "The following organizations may link to our Website without prior written approval:",
        ],
        bullets: [
            "Government agencies.",
            "Search engines.",
            "News organizations.",
            "Online directory distributors may link to our Website in the same manner as they hyperlink to the Websites of other listed businesses.",
            "System-wide Accredited Businesses, except soliciting non-profit organizations, charity shopping malls, and charity fundraising groups which may not hyperlink to our Website.",
        ],
        after: [
            "These organizations may link to our home page, publications or other Website information so long as the link is not deceptive, does not falsely imply sponsorship, endorsement or approval, and fits within the context of the linking party's site.",
            "We may consider and approve other link requests from commonly-known consumer and/or business information sources, community sites, associations, online directory distributors, internet portals, accounting, law and consulting firms, and educational institutions and trade associations.",
            "We will approve link requests from these organizations if we decide that the link would not make us look unfavorably to ourselves or our accredited businesses, the organization does not have any negative records with us, and the link is in the context of general resource information.",
            "If you are one of the organizations listed above and are interested in linking to our website, please contact us by email with your name, organization name, contact information, website URL, and the URLs from which you intend to link to our Website.",
            "Approved organizations may hyperlink to our Website by use of our corporate name, the URL being linked to, or another description that makes sense within the context of the linking party's site.",
            "No use of Tranzift's logo or other artwork will be allowed for linking without a trademark license agreement.",
        ],
    },
    {
        id: "iframes",
        title: "iFrames",
        icon: Globe,
        content: [
            "Without prior approval and written permission, you may not create frames around our Webpages that alter in any way the visual presentation or appearance of our Website.",
        ],
    },
    {
        id: "content-liability",
        title: "Content Liability",
        icon: AlertCircle,
        content: [
            "We shall not be held responsible for any content that appears on your Website. You agree to protect and defend us against all claims arising on your Website. No link(s) should appear on any Website that may be interpreted as libelous, obscene or criminal, or which infringes, otherwise violates, or advocates the infringement or other violation of any third-party rights.",
        ],
    },
    {
        id: "reservation-rights",
        title: "Reservation of Rights",
        icon: ShieldCheck,
        content: [
            "We reserve the right to request that you remove all links or any particular link to our Website. You agree to immediately remove all links to our Website upon request. We also reserve the right to amend these Terms and Conditions and our linking policy at any time. By continuously linking to our Website, you agree to be bound by and follow these linking Terms and Conditions.",
        ],
    },
    {
        id: "removal-links",
        title: "Removal of Links from Our Website",
        icon: Link2,
        content: [
            "If you find any link on our Website that is offensive for any reason, you are free to contact and inform us at any moment. We will consider requests to remove links but are not obligated to do so or to respond to you directly.",
        ],
    },
];

const fullWidthSections = [
    "liability",
    "intellectual-property",
    "comments",
    "hyperlinking",
    "content-liability",
    "reservation-rights",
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

export default function TermsAndConditions() {
    const [theme, setTheme] = useState(DEFAULT_THEME);
    const [activeSection, setActiveSection] = useState(sections[0]?.id || "");
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [readingProgress, setReadingProgress] = useState(0);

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

        const handleWebsiteColorsUpdated = () => loadWebsiteColors();

        window.addEventListener("websiteColorsUpdated", handleWebsiteColorsUpdated);

        return () => {
            window.removeEventListener("websiteColorsUpdated", handleWebsiteColorsUpdated);
        };
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            const scrollTop = window.scrollY;
            const scrollHeight =
                document.documentElement.scrollHeight - window.innerHeight;

            const progress =
                scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;

            setReadingProgress(Math.min(100, Math.max(0, progress)));

            let currentSection = sections[0]?.id;

            sections.forEach((section) => {
                const element = document.getElementById(section.id);

                if (element && element.getBoundingClientRect().top <= 170) {
                    currentSection = section.id;
                }
            });

            if (currentSection) {
                setActiveSection(currentSection);
            }
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        handleScroll();

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const navigateToSection = (id) => {
        const element = document.getElementById(id);

        if (element) {
            setActiveSection(id);
            setMobileMenuOpen(false);

            element.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }
    };

    const renderParagraph = (paragraph, index) => {
        if (paragraph.includes("support@tranzift.com")) {
            const parts = paragraph.split("support@tranzift.com");

            return (
                <p key={index}>
                    {parts[0]}
                    <a
                        href="mailto:support@tranzift.com"
                        className="font-semibold text-[var(--website-primary)] underline decoration-[var(--website-secondary)] underline-offset-4 transition hover:opacity-70"
                    >
                        support@tranzift.com
                    </a>
                    {parts[1]}
                </p>
            );
        }

        if (paragraph.includes("https://tranzift.com/")) {
            const parts = paragraph.split("https://tranzift.com/");

            return (
                <p key={index}>
                    {parts[0]}
                    <a
                        href="https://tranzift.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[var(--website-primary)] underline decoration-[var(--website-secondary)] underline-offset-4"
                    >
                        https://tranzift.com/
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
            {/* Hero */}
            <section className="relative isolate overflow-hidden bg-[var(--website-primary)] text-white">
                <div className="pointer-events-none absolute -right-24 -top-36 h-80 w-80 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -bottom-44 right-1/3 h-80 w-80 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute left-1/3 top-0 h-64 w-64 rounded-full bg-white/5 blur-3xl" />

                <div className="relative mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-11 lg:px-8 lg:py-12">
                    <div className="max-w-3xl">
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5">
                            <Scale
                                size={13}
                                className="text-[var(--website-accent)]"
                            />
                            <span className="text-[9px] font-bold uppercase tracking-[1.6px] text-white/90">
                                Legal Center
                            </span>
                        </div>

                        <h1 className="text-[29px] font-bold leading-tight tracking-tight sm:text-[37px] lg:text-[43px]">
                            Terms &{" "}
                            <span className="font-serif italic text-[var(--website-accent)]">
                                Conditions
                            </span>
                        </h1>

                        <p className="mt-3 max-w-2xl text-[12px] leading-6 text-white/75 sm:text-[13px]">
                            Welcome to Tranzift. Please read these Terms and
                            Conditions carefully to understand the rules,
                            responsibilities and guidelines that apply when
                            using our website and services.
                        </p>

                        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2.5 text-[10px] font-medium text-white/85">
                            <span className="flex items-center gap-1.5">
                                <CheckCircle2
                                    size={13}
                                    className="text-[var(--website-accent)]"
                                />
                                Clear terms
                            </span>
                            <span className="flex items-center gap-1.5">
                                <ShieldCheck
                                    size={13}
                                    className="text-[var(--website-accent)]"
                                />
                                Transparent services
                            </span>
                            <span className="flex items-center gap-1.5">
                                <LockKeyhole
                                    size={13}
                                    className="text-[var(--website-accent)]"
                                />
                                Secure experience
                            </span>
                        </div>
                    </div>

                    <div className="mt-7 grid max-w-2xl grid-cols-3 gap-2.5">
                        <div className="rounded-xl border border-white/15 bg-white/10 p-3">
                            <FileText
                                size={17}
                                className="mb-2 text-[var(--website-accent)]"
                            />
                            <p className="text-xl font-bold">
                                {String(sections.length).padStart(2, "0")}
                            </p>
                            <p className="mt-0.5 text-[8px] font-semibold uppercase tracking-wider text-white/65">
                                Legal sections
                            </p>
                        </div>

                        <div className="rounded-xl border border-white/15 bg-white/10 p-3">
                            <ShieldCheck
                                size={17}
                                className="mb-2 text-[var(--website-accent)]"
                            />
                            <p className="text-xl font-bold">100%</p>
                            <p className="mt-0.5 text-[8px] font-semibold uppercase tracking-wider text-white/65">
                                Transparency
                            </p>
                        </div>

                        <div className="rounded-xl border border-white/15 bg-white/10 p-3">
                            <BookOpen
                                size={17}
                                className="mb-2 text-[var(--website-accent)]"
                            />
                            <p className="text-xl font-bold">Guide</p>
                            <p className="mt-0.5 text-[8px] font-semibold uppercase tracking-wider text-white/65">
                                Terms of use
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Breadcrumb */}
            <div className="border-b border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] bg-[var(--website-surface)]">
                <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 text-[10px] sm:px-6 lg:px-8">
                    <Link
                        href="/"
                        className="font-medium opacity-60 transition hover:text-[var(--website-primary)] hover:opacity-100"
                    >
                        Home
                    </Link>

                    <ChevronRight size={12} className="opacity-40" />

                    <span className="font-semibold text-[var(--website-primary)]">
                        Terms & Conditions
                    </span>
                </div>
            </div>

            {/* Quick Information */}
            <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                        {
                            icon: FileText,
                            title: `${sections.length} Legal Sections`,
                            description: "Important terms and policies",
                        },
                        {
                            icon: ShieldCheck,
                            title: "Transparent Usage",
                            description: "Understand your responsibilities",
                        },
                        {
                            icon: Mail,
                            title: "Customer Support",
                            description: "We are here to help you",
                        },
                    ].map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={index}
                                className="flex items-center gap-3 rounded-xl border border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] bg-[var(--website-surface)] p-3 shadow-sm"
                            >
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--website-secondary)_15%,var(--website-background))] text-[var(--website-secondary)]">
                                    <Icon size={17} />
                                </div>

                                <div>
                                    <p className="text-[12px] font-bold text-[var(--website-primary)]">
                                        {item.title}
                                    </p>
                                    <p className="mt-0.5 text-[10px] opacity-60">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Introduction */}
            <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--website-secondary)_25%,transparent)] bg-[var(--website-surface)] p-4 shadow-sm sm:p-5">
                    <div className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-full bg-[color-mix(in_srgb,var(--website-secondary)_10%,transparent)] blur-3xl" />

                    <div className="relative">
                        <div className="mb-3 flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--website-secondary)_15%,var(--website-background))] text-[var(--website-secondary)]">
                                <Building2 size={15} />
                            </div>

                            <span className="text-[9px] font-bold uppercase tracking-[1.6px] text-[var(--website-secondary)]">
                                Welcome to Tranzift
                            </span>
                        </div>

                        <h2 className="font-serif text-xl font-bold text-[var(--website-primary)] sm:text-2xl">
                            Terms and Conditions
                        </h2>

                        <div className="mt-3 max-w-5xl space-y-3 text-[12px] leading-6 opacity-75 sm:text-[13px]">
                            <p>
                                These terms and conditions outline the rules
                                and regulations for the use of Tranzift&apos;s
                                Website, located at{" "}
                                <a
                                    href="https://tranzift.com/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-semibold text-[var(--website-primary)] underline decoration-[var(--website-secondary)] underline-offset-4"
                                >
                                    https://tranzift.com/
                                </a>.
                            </p>

                            <p>
                                These Terms and Conditions (&quot;Terms&quot;)
                                govern your use of the Tranzift.com website,
                                operated by Aashiya Technologies Private
                                Limited (&quot;we,&quot; &quot;us,&quot; or
                                &quot;our&quot;). By accessing or using our
                                Website, you agree to comply with and be bound
                                by these Terms. If you do not agree with these
                                Terms, please refrain from using our services.
                            </p>

                            <p>
                                The following terminology applies to these
                                Terms and Conditions, Privacy Statement and
                                Disclaimer Notice and all Agreements:
                                &quot;Client&quot;, &quot;You&quot; and
                                &quot;Your&quot; refers to you, the person
                                logging on this website and complying with the
                                Company&apos;s terms and conditions. &quot;The
                                Company&quot;, &quot;Ourselves&quot;,
                                &quot;We&quot;, &quot;Our&quot; and
                                &quot;Us&quot; refers to our Company.
                                &quot;Party&quot;, &quot;Parties&quot;, or
                                &quot;Us&quot; refers to both the Client and
                                ourselves. All terms refer to the offer,
                                acceptance and consideration of payment
                                necessary to undertake the process of our
                                assistance to the Client in the most
                                appropriate manner for the express purpose of
                                meeting the Client&apos;s needs in respect of
                                provision of the Company&apos;s stated
                                services, in accordance with and subject to
                                prevailing law. Any use of the above
                                terminology or other words in the singular,
                                plural, capitalization and/or he/she or they
                                are taken as interchangeable and therefore as
                                referring to the same.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Terms Content */}
            <section className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-8 lg:px-8">
                <div className="mb-5">
                    <div className="mb-1.5 flex items-center gap-2 text-[9px] font-bold uppercase tracking-[1.6px] text-[var(--website-secondary)]">
                        <Landmark size={13} />
                        Legal Information
                    </div>

                    <h2 className="font-serif text-xl font-bold tracking-tight text-[var(--website-primary)] sm:text-2xl">
                        Understanding Our Terms
                    </h2>

                    <p className="mt-1 text-[11px] opacity-60">
                        Explore the terms and conditions that govern your use
                        of Tranzift.
                    </p>
                </div>

                <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[245px_minmax(0,1fr)] lg:gap-6">
                    {/* Sidebar */}
                    <aside className="lg:sticky lg:top-5">
                        <div className="overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] bg-[var(--website-surface)] shadow-sm">
                            <div className="flex items-center justify-between bg-[var(--website-primary)] px-4 py-3 text-white">
                                <div className="flex items-center gap-2">
                                    <List
                                        size={15}
                                        className="text-[var(--website-accent)]"
                                    />
                                    <span className="text-[11px] font-bold">
                                        Table of Contents
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setMobileMenuOpen(!mobileMenuOpen)
                                    }
                                    className="rounded-md p-1 transition hover:bg-white/10 lg:hidden"
                                    aria-label="Toggle table of contents"
                                >
                                    {mobileMenuOpen ? (
                                        <X size={17} />
                                    ) : (
                                        <Menu size={17} />
                                    )}
                                </button>
                            </div>

                            <div className="border-b border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] px-4 py-3">
                                <div className="mb-2 flex items-center justify-between">
                                    <span className="text-[9px] font-semibold uppercase tracking-wider opacity-55">
                                        Reading progress
                                    </span>
                                    <span className="text-[10px] font-bold text-[var(--website-primary)]">
                                        {Math.round(readingProgress)}%
                                    </span>
                                </div>

                                <div className="h-1.5 overflow-hidden rounded-full bg-[var(--website-background)]">
                                    <div
                                        className="h-full rounded-full bg-[var(--website-secondary)] transition-all duration-200"
                                        style={{ width: `${readingProgress}%` }}
                                    />
                                </div>
                            </div>

                            <div
                                className={`${
                                    mobileMenuOpen ? "block" : "hidden"
                                } lg:block`}
                            >
                                <nav className="max-h-[65vh] space-y-0.5 overflow-y-auto p-2">
                                    {sections.map((section, index) => {
                                        const Icon = section.icon;
                                        const isActive =
                                            activeSection === section.id;

                                        return (
                                            <button
                                                key={section.id}
                                                type="button"
                                                onClick={() =>
                                                    navigateToSection(section.id)
                                                }
                                                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition ${
                                                    isActive
                                                        ? "bg-[color-mix(in_srgb,var(--website-secondary)_13%,var(--website-background))] text-[var(--website-primary)]"
                                                        : "opacity-65 hover:bg-[var(--website-background)] hover:opacity-100"
                                                }`}
                                            >
                                                <span
                                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[9px] font-bold ${
                                                        isActive
                                                            ? "bg-[var(--website-primary)] text-white"
                                                            : "bg-[var(--website-background)] text-[var(--website-secondary)]"
                                                    }`}
                                                >
                                                    {String(index + 1).padStart(
                                                        2,
                                                        "0"
                                                    )}
                                                </span>

                                                <span className="min-w-0 flex-1 text-[10px] font-semibold leading-4">
                                                    {section.title}
                                                </span>

                                                {isActive && (
                                                    <ChevronRight
                                                        size={13}
                                                        className="shrink-0 text-[var(--website-secondary)]"
                                                    />
                                                )}
                                            </button>
                                        );
                                    })}
                                </nav>
                            </div>

                            <div className="border-t border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] p-3">
                                <div className="rounded-lg bg-[var(--website-background)] p-3">
                                    <div className="mb-2 flex items-center gap-2">
                                        <ShieldCheck
                                            size={14}
                                            className="text-[var(--website-secondary)]"
                                        />
                                        <span className="text-[10px] font-bold text-[var(--website-primary)]">
                                            Your Agreement Matters
                                        </span>
                                    </div>

                                    <p className="text-[10px] leading-5 opacity-65">
                                        Please review all terms carefully
                                        before using our platform and services.
                                    </p>
                                </div>

                                <div className="mt-3 flex items-center gap-2">
                                    <Mail
                                        size={14}
                                        className="shrink-0 text-[var(--website-secondary)]"
                                    />
                                    <div className="min-w-0">
                                        <p className="text-[9px] opacity-50">
                                            Need help?
                                        </p>
                                        <a
                                            href="mailto:support@tranzift.com"
                                            className="break-all text-[10px] font-semibold text-[var(--website-primary)] hover:underline"
                                        >
                                            support@tranzift.com
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Main Sections */}
                    <div className="min-w-0">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <p className="text-[9px] font-bold uppercase tracking-[1.5px] text-[var(--website-secondary)]">
                                    Official Document
                                </p>
                                <h3 className="mt-0.5 font-serif text-lg font-bold text-[var(--website-primary)]">
                                    Terms & Conditions Details
                                </h3>
                            </div>

                            <span className="rounded-full border border-[color-mix(in_srgb,var(--website-secondary)_25%,transparent)] bg-[color-mix(in_srgb,var(--website-secondary)_10%,var(--website-surface))] px-3 py-1.5 text-[9px] font-semibold text-[var(--website-primary)]">
                                {sections.length} Sections
                            </span>
                        </div>

                        <div className="space-y-3">
                            {sections.map((section, index) => {
                                const Icon = section.icon;
                                const isActive =
                                    activeSection === section.id;
                                const isFullWidth =
                                    fullWidthSections.includes(section.id);

                                return (
                                    <article
                                        id={section.id}
                                        key={section.id}
                                        className={`group scroll-mt-24 overflow-hidden rounded-xl border bg-[var(--website-surface)] shadow-sm transition duration-300 hover:shadow-md ${
                                            isActive
                                                ? "border-[color-mix(in_srgb,var(--website-secondary)_50%,transparent)]"
                                                : "border-[color-mix(in_srgb,var(--website-text)_10%,transparent)]"
                                        }`}
                                    >
                                        <div className="h-0.5 w-full bg-[linear-gradient(90deg,var(--website-primary),var(--website-secondary),var(--website-accent))]" />

                                        <div className="p-4 sm:p-5">
                                            <div className="mb-3 flex items-center gap-2.5">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--website-secondary)_14%,var(--website-background))] text-[var(--website-secondary)] transition group-hover:bg-[var(--website-primary)] group-hover:text-white">
                                                    <Icon size={17} />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="mb-0.5 text-[8px] font-bold uppercase tracking-[1.4px] text-[var(--website-secondary)]">
                                                        Section{" "}
                                                        {String(index + 1).padStart(
                                                            2,
                                                            "0"
                                                        )}
                                                    </p>

                                                    <h3 className="font-serif text-[14px] font-bold leading-snug text-[var(--website-primary)] sm:text-[15px]">
                                                        {section.title}
                                                    </h3>
                                                </div>

                                                <span className="hidden text-xl font-bold text-[color-mix(in_srgb,var(--website-secondary)_20%,transparent)] sm:block">
                                                    {String(index + 1).padStart(
                                                        2,
                                                        "0"
                                                    )}
                                                </span>
                                            </div>

                                            <div
                                                className={`space-y-2.5 text-[12px] leading-6 opacity-75 sm:text-[13px] ${
                                                    isFullWidth
                                                        ? "md:columns-2 md:gap-7"
                                                        : ""
                                                }`}
                                            >
                                                {section.content?.map(
                                                    (paragraph, paragraphIndex) =>
                                                        renderParagraph(
                                                            paragraph,
                                                            paragraphIndex
                                                        )
                                                )}
                                            </div>

                                            {section.bullets && (
                                                <ul
                                                    className={`mt-3 grid grid-cols-1 gap-2 ${
                                                        isFullWidth
                                                            ? "sm:grid-cols-2"
                                                            : ""
                                                    }`}
                                                >
                                                    {section.bullets.map(
                                                        (item, bulletIndex) => (
                                                            <li
                                                                key={bulletIndex}
                                                                className="flex items-start gap-2 rounded-lg bg-[var(--website-background)] p-2.5 text-[11px] leading-5 sm:text-xs"
                                                            >
                                                                <CheckCircle2
                                                                    size={14}
                                                                    className="mt-0.5 shrink-0 text-[var(--website-secondary)]"
                                                                />

                                                                <span className="opacity-80">
                                                                    {item}
                                                                </span>
                                                            </li>
                                                        )
                                                    )}
                                                </ul>
                                            )}

                                            {section.after && (
                                                <div className="mt-3 space-y-2.5 border-t border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] pt-3 text-[12px] leading-6 opacity-75 sm:text-[13px]">
                                                    {section.after.map(
                                                        (paragraph, paragraphIndex) =>
                                                            renderParagraph(
                                                                paragraph,
                                                                paragraphIndex
                                                            )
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

            {/* Contact CTA */}
            <section className="mx-auto max-w-7xl px-4 pb-9 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-xl bg-[linear-gradient(115deg,var(--website-primary),var(--website-secondary))] p-5 text-white shadow-md sm:p-6">
                    <div className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full border border-white/10" />
                    <div className="pointer-events-none absolute -bottom-28 right-1/3 h-56 w-56 rounded-full border border-white/10" />

                    <div className="relative flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
                        <div className="max-w-xl">
                            <div className="mb-2 flex items-center gap-2 text-[var(--website-accent)]">
                                <MessageCircle size={15} />
                                <span className="text-[9px] font-bold uppercase tracking-[1.6px]">
                                    Need Assistance?
                                </span>
                            </div>

                            <h2 className="font-serif text-xl font-bold sm:text-2xl">
                                Have Questions About Our Terms?
                            </h2>

                            <p className="mt-2 text-[12px] leading-6 text-white/75 sm:text-[13px]">
                                If you have any questions or need clarification
                                about these Terms and Conditions, our support
                                team is ready to assist you.
                            </p>

                            <a
                                href="mailto:support@tranzift.com"
                                className="mt-2 inline-block text-[11px] font-semibold text-[var(--website-accent)] hover:underline"
                            >
                                support@tranzift.com
                            </a>
                        </div>

                        <Link
                            href="/contact"
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--website-accent)] px-5 py-2.5 text-[11px] font-bold text-[var(--website-primary)] shadow-sm transition hover:brightness-110"
                        >
                            Contact Us
                            <ArrowRight size={14} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-[color-mix(in_srgb,var(--website-text)_10%,transparent)] bg-[var(--website-surface)]">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
                    <div className="flex items-center gap-2 text-[10px] opacity-60">
                        <BadgeCheck
                            size={13}
                            className="text-[var(--website-secondary)]"
                        />
                        Tranzift Legal Information
                    </div>

                    <p className="text-[10px] opacity-50">
                        © 2026 Aashiya Technologies Private Limited. All rights reserved.
                    </p>
                </div>
            </footer>
        </main>
    );
}