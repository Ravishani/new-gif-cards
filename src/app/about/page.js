"use client";

import Link from "next/link";
import {
    ArrowRight,
    ShieldCheck,
    Wallet,
    Smartphone,
    Target,
    Eye,
    Users,
    Handshake,
    HeartHandshake,
    Globe,
    LockKeyhole,
    CheckCircle2,
    Headset,
    Building2,
    Sparkles,
} from "lucide-react";

const services = [
    {
        icon: Wallet,
        title: "Utility Bill Payments",
        description:
            "Pay your electricity, water, gas and other utility bills online without standing in long queues or dealing with complicated paperwork.",
    },
    {
        icon: Smartphone,
        title: "Mobile Recharge",
        description:
            "Stay connected with your loved ones. Recharge your prepaid mobile phone in just a few simple steps, anytime and anywhere.",
    },
    {
        icon: Target,
        title: "Financial Management",
        description:
            "Manage your financial activities through a convenient digital platform and make informed decisions with greater confidence.",
    },
];

const benefits = [
    {
        icon: CheckCircle2,
        title: "Convenience",
        description:
            "Manage payments and financial transactions from your home or on the go. Access your services whenever you need them.",
    },
    {
        icon: ShieldCheck,
        title: "Security",
        description:
            "We prioritize the protection of your personal and financial information through appropriate security practices and protocols.",
    },
    {
        icon: LockKeyhole,
        title: "Reliability",
        description:
            "Count on Tranzift for a smooth and convenient payment experience across supported services and transactions.",
    },
];

const commitments = [
    {
        icon: HeartHandshake,
        title: "Our Commitment",
        description:
            "We are committed to delivering exceptional service and value to our customers. We believe in building long-term relationships based on trust, integrity and transparency.",
    },
    {
        icon: Users,
        title: "Our Team",
        description:
            "Our dedicated team of professionals works towards helping customers access convenient digital payment services with the support and guidance they need.",
    },
    {
        icon: Eye,
        title: "Our Vision",
        description:
            "Our vision is to become a leading provider of innovative payment solutions that empower individuals and businesses in an ever-changing digital world.",
    },
    {
        icon: Globe,
        title: "Community Involvement",
        description:
            "We believe in contributing positively to the communities we serve and supporting initiatives that create meaningful impact.",
    },
    {
        icon: Handshake,
        title: "Partnerships",
        description:
            "We value collaboration with industry partners and innovators to continuously improve our services and meet the evolving needs of our customers.",
    },
    {
        icon: Sparkles,
        title: "Transparency",
        description:
            "We believe in keeping our customers informed about our services, processes and applicable charges so they can make confident decisions.",
    },
];

export default function AboutPage() {
    return (
        <main className="overflow-hidden bg-[var(--website-background,#F8F5EF)] text-[var(--website-text,#25201D)]">

            {/* Hero Section */}
            <section className="relative px-4 py-12 sm:px-6 lg:py-16">
                <div className="pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full bg-[var(--website-accent,#DCC18F)]/15 blur-3xl" />

                <div className="pointer-events-none absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-[var(--website-secondary,#B89559)]/10 blur-3xl" />

                <div className="relative mx-auto max-w-3xl text-center">

                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--website-secondary,#B89559)]/30 bg-white/70 px-3.5 py-1.5">
                        <Building2
                            size={13}
                            className="text-[var(--website-secondary,#B89559)]"
                        />

                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--website-secondary,#B89559)]">
                            About Tranzift
                        </span>
                    </div>

                    <h1 className="font-serif text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">
                        Simplifying Payments
                        <span className="block italic text-[var(--website-secondary,#B89559)]">
                            Empowering Everyday Life
                        </span>
                    </h1>

                    <p className="mx-auto mt-4 max-w-xl text-[13px] leading-7 text-[var(--website-text,#25201D)]/65 sm:text-sm">
                        Your trusted destination for convenient recharges,
                        utility bill payments and digital payment solutions.
                        We make everyday financial transactions simpler,
                        faster and more accessible.
                    </p>

                    <div className="mt-6 flex items-center justify-center gap-3">
                        <span className="h-px w-10 bg-[var(--website-secondary,#B89559)]/50" />

                        <Wallet
                            size={18}
                            strokeWidth={1.5}
                            className="text-[var(--website-secondary,#B89559)]"
                        />

                        <span className="h-px w-10 bg-[var(--website-secondary,#B89559)]/50" />
                    </div>

                </div>
            </section>

            {/* About Story */}
            <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:pb-20">

                <div className="relative mx-auto w-full max-w-lg">

                    <div className="absolute -left-3 -top-3 h-20 w-20 rounded-tl-2xl border-l-2 border-t-2 border-[var(--website-secondary,#B89559)]" />

                    <div className="relative overflow-hidden rounded-xl border border-[var(--website-border,#E8DCC9)] bg-white p-2 shadow-lg shadow-black/5">

                        <img
                            src="/images/about-story.jpg"
                            alt="Tranzift digital payment solutions"
                            className="h-[280px] w-full rounded-lg bg-[var(--website-primary,#51232D)]/5 object-cover sm:h-[350px]"
                        />

                    </div>

                    <div className="absolute -bottom-4 right-3 flex items-center gap-2.5 rounded-lg border border-[var(--website-border,#E8DCC9)] bg-white px-3.5 py-2.5 shadow-lg sm:right-6">

                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--website-primary,#51232D)]/10 text-[var(--website-primary,#51232D)]">
                            <ShieldCheck size={18} />
                        </div>

                        <div>
                            <p className="font-serif text-[13px] font-semibold">
                                Trusted Solutions
                            </p>

                            <p className="text-[10px] text-gray-500">
                                Convenient digital payments
                            </p>
                        </div>

                    </div>

                    <div className="absolute -bottom-3 -left-3 -z-10 h-20 w-20 rounded-bl-2xl border-b-2 border-l-2 border-[var(--website-secondary,#B89559)]" />

                </div>

                <div className="pt-3 lg:pt-0">

                    <div className="mb-3 flex items-center gap-2.5">
                        <span className="h-px w-7 bg-[var(--website-secondary,#B89559)]" />

                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--website-secondary,#B89559)]">
                            Who We Are
                        </span>
                    </div>

                    <h2 className="max-w-lg font-serif text-2xl font-semibold leading-snug sm:text-3xl lg:text-[34px]">
                        Welcome to
                        <span className="text-[var(--website-secondary,#B89559)]">
                            {" "}Tranzift.com
                        </span>
                    </h2>

                    <p className="mt-4 text-[13px] leading-7 text-[var(--website-text,#25201D)]/70 sm:text-sm">
                        Welcome to <strong>TRANZIFT.COM</strong>, a brand of
                        <strong> AASHIYA TECHNOLOGY PRIVATE LIMITED</strong>,
                        your go-to destination for easy and convenient
                        recharges and bill payments.
                    </p>

                    <p className="mt-3 text-[13px] leading-7 text-[var(--website-text,#25201D)]/70 sm:text-sm">
                        We are committed to simplifying everyday financial
                        activities by providing a seamless platform to
                        recharge mobile phones, pay utility bills and access
                        convenient digital payment services, all from the
                        comfort of your home or on the go.
                    </p>

                    <p className="mt-3 text-[13px] leading-7 text-[var(--website-text,#25201D)]/70 sm:text-sm">
                        Our mission is to make recharges and utility payments
                        hassle-free and accessible for everyone.
                    </p>

                    <div className="mt-6 grid grid-cols-2 gap-3">

                        <div className="rounded-lg border border-[var(--website-border,#E8DCC9)] bg-white/75 p-3.5 transition hover:border-[var(--website-secondary,#B89559)]/60 hover:shadow-sm">

                            <Smartphone
                                size={19}
                                className="text-[var(--website-secondary,#B89559)]"
                            />

                            <h3 className="mt-2.5 font-serif text-sm font-semibold">
                                Easy Payments
                            </h3>

                            <p className="mt-1 text-[11px] leading-5 text-gray-500">
                                Convenient digital transactions.
                            </p>

                        </div>

                        <div className="rounded-lg border border-[var(--website-border,#E8DCC9)] bg-white/75 p-3.5 transition hover:border-[var(--website-secondary,#B89559)]/60 hover:shadow-sm">

                            <ShieldCheck
                                size={19}
                                className="text-[var(--website-secondary,#B89559)]"
                            />

                            <h3 className="mt-2.5 font-serif text-sm font-semibold">
                                Customer First
                            </h3>

                            <p className="mt-1 text-[11px] leading-5 text-gray-500">
                                Focused on your convenience.
                            </p>

                        </div>

                    </div>

                    <Link
                        href="/contact"
                        className="mt-6 inline-flex items-center gap-2.5 rounded-md bg-[var(--website-primary,#51232D)] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition hover:opacity-90"
                    >
                        Contact Us
                        <ArrowRight size={14} />
                    </Link>

                </div>

            </section>

            {/* Services Section */}
            <section className="border-y border-[var(--website-border,#E8DCC9)] bg-white/50 px-4 py-14 sm:px-6 lg:py-16">

                <div className="mx-auto max-w-6xl">

                    <div className="mx-auto mb-9 max-w-2xl text-center">

                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--website-secondary,#B89559)]">
                            What We Offer
                        </span>

                        <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
                            Solutions Designed Around You
                        </h2>

                        <p className="mt-3 text-[13px] leading-6 text-[var(--website-text,#25201D)]/65">
                            Explore convenient digital services designed to
                            make your everyday transactions easier.
                        </p>

                    </div>

                    <div className="grid gap-4 md:grid-cols-3">

                        {services.map((service, index) => {
                            const Icon = service.icon;

                            return (
                                <div
                                    key={service.title}
                                    className="group rounded-xl border border-[var(--website-border,#E8DCC9)] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-[var(--website-secondary,#B89559)]/60 hover:shadow-lg hover:shadow-black/5"
                                >

                                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--website-primary,#51232D)]/5 text-[var(--website-secondary,#B89559)] transition group-hover:bg-[var(--website-primary,#51232D)] group-hover:text-white">

                                        <Icon size={21} strokeWidth={1.7} />

                                    </div>

                                    <span className="mt-5 block text-[10px] font-semibold tracking-[0.15em] text-[var(--website-secondary,#B89559)]">
                                        0{index + 1}
                                    </span>

                                    <h3 className="mt-2 font-serif text-lg font-semibold">
                                        {service.title}
                                    </h3>

                                    <p className="mt-2 text-[12px] leading-6 text-[var(--website-text,#25201D)]/65">
                                        {service.description}
                                    </p>

                                </div>
                            );
                        })}

                    </div>

                </div>

            </section>

            {/* Mission and Why Choose Us */}
            <section className="px-4 py-14 sm:px-6 lg:py-16">

                <div className="mx-auto max-w-6xl">

                    <div className="grid gap-5 lg:grid-cols-2">

                        <div className="relative overflow-hidden rounded-xl bg-[var(--website-primary,#51232D)] p-6 text-white sm:p-8">

                            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border border-white/10" />

                            <div className="relative">

                                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/10 text-[var(--website-accent,#DCC18F)]">
                                    <Target size={22} />
                                </div>

                                <span className="mt-5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--website-accent,#DCC18F)]">
                                    Our Purpose
                                </span>

                                <h2 className="mt-2 font-serif text-2xl font-semibold">
                                    Our Mission
                                </h2>

                                <p className="mt-4 text-[13px] leading-7 text-white/80">
                                    At Tranzift, our mission is to empower
                                    individuals and businesses with reliable,
                                    secure and convenient payment options
                                    that enhance their everyday lives.
                                </p>

                                <p className="mt-3 text-[13px] leading-7 text-white/80">
                                    We believe everyone deserves access to
                                    hassle-free financial services that help
                                    them manage their payments with ease
                                    and confidence.
                                </p>

                            </div>

                        </div>

                        <div className="rounded-xl border border-[var(--website-border,#E8DCC9)] bg-white p-6 sm:p-8">

                            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--website-secondary,#B89559)]/10 text-[var(--website-secondary,#B89559)]">
                                <ShieldCheck size={22} />
                            </div>

                            <span className="mt-5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--website-secondary,#B89559)]">
                                Why Tranzift
                            </span>

                            <h2 className="mt-2 font-serif text-2xl font-semibold">
                                Why Choose Us?
                            </h2>

                            <div className="mt-5 space-y-4">

                                {benefits.map((benefit) => {
                                    const Icon = benefit.icon;

                                    return (
                                        <div
                                            key={benefit.title}
                                            className="flex gap-3"
                                        >

                                            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--website-primary,#51232D)]/5 text-[var(--website-secondary,#B89559)]">
                                                <Icon size={16} />
                                            </div>

                                            <div>
                                                <h3 className="text-[13px] font-semibold">
                                                    {benefit.title}
                                                </h3>

                                                <p className="mt-1 text-[11px] leading-5 text-gray-500">
                                                    {benefit.description}
                                                </p>
                                            </div>

                                        </div>
                                    );
                                })}

                            </div>

                        </div>

                    </div>

                </div>

            </section>

            {/* Our Values */}
            <section className="border-y border-[var(--website-border,#E8DCC9)] bg-white/50 px-4 py-14 sm:px-6 lg:py-16">

                <div className="mx-auto max-w-6xl">

                    <div className="mb-9 text-center">

                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--website-secondary,#B89559)]">
                            What Defines Us
                        </span>

                        <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
                            Our Values & Commitments
                        </h2>

                        <p className="mx-auto mt-3 max-w-xl text-[13px] leading-6 text-[var(--website-text,#25201D)]/65">
                            The principles that guide our work and shape
                            our commitment to customers and partners.
                        </p>

                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                        {commitments.map((item, index) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.title}
                                    className="rounded-xl border border-[var(--website-border,#E8DCC9)] bg-white p-5 transition duration-300 hover:border-[var(--website-secondary,#B89559)]/60 hover:shadow-md"
                                >

                                    <div className="flex items-center justify-between">

                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--website-primary,#51232D)]/5 text-[var(--website-secondary,#B89559)]">
                                            <Icon size={19} />
                                        </div>

                                        <span className="font-serif text-xl text-[var(--website-secondary,#B89559)]/40">
                                            0{index + 1}
                                        </span>

                                    </div>

                                    <h3 className="mt-4 font-serif text-base font-semibold">
                                        {item.title}
                                    </h3>

                                    <p className="mt-2 text-[12px] leading-6 text-[var(--website-text,#25201D)]/65">
                                        {item.description}
                                    </p>

                                </div>
                            );
                        })}

                    </div>

                </div>

            </section>

            {/* Our Journey */}
            <section className="px-4 py-14 sm:px-6 lg:py-16">

                <div className="mx-auto max-w-4xl text-center">

                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--website-secondary,#B89559)]/10 text-[var(--website-secondary,#B89559)]">
                        <Sparkles size={22} />
                    </div>

                    <span className="mt-4 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--website-secondary,#B89559)]">
                        Moving Forward
                    </span>

                    <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
                        Our Journey Is Just Beginning
                    </h2>

                    <p className="mx-auto mt-4 max-w-2xl text-[13px] leading-7 text-[var(--website-text,#25201D)]/70">
                        Our journey at Tranzift is continuously evolving.
                        We are excited to grow, innovate and improve the
                        way people access digital payment services.
                        Join us as we work towards making financial
                        transactions more accessible, convenient and
                        inclusive for everyone.
                    </p>

                    <p className="mx-auto mt-3 max-w-2xl text-[13px] leading-7 text-[var(--website-text,#25201D)]/70">
                        Whether you are a busy professional, a student
                        or a homemaker, Tranzift aims to simplify your
                        everyday payment experience.
                    </p>

                </div>

            </section>

            {/* Contact CTA */}
            <section className="px-4 pb-14 sm:px-6 lg:pb-16">

                <div className="relative mx-auto max-w-6xl overflow-hidden rounded-xl bg-[var(--website-primary,#51232D)] px-6 py-9 text-center text-white sm:px-10 sm:py-11">

                    <div className="pointer-events-none absolute -left-16 -top-20 h-52 w-52 rounded-full border border-white/10" />

                    <div className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full border border-white/10" />

                    <div className="relative">

                        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-[var(--website-accent,#DCC18F)]">
                            <Headset size={21} />
                        </div>

                        <span className="mt-4 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--website-accent,#DCC18F)]">
                            We Are Here For You
                        </span>

                        <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
                            Stay Connected With Tranzift
                        </h2>

                        <p className="mx-auto mt-3 max-w-xl text-[12px] leading-6 text-white/75 sm:text-[13px]">
                            Thank you for choosing Tranzift.com as your
                            trusted partner for recharges and bill payments.
                            For any inquiries or feedback, our team is here
                            to assist you.
                        </p>

                        <Link
                            href="/contact"
                            className="mt-6 inline-flex items-center gap-2.5 rounded-md bg-[var(--website-accent,#DCC18F)] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--website-primary,#51232D)] transition hover:opacity-90"
                        >
                            Get In Touch
                            <ArrowRight size={14} />
                        </Link>

                    </div>

                </div>

            </section>

        </main>
    );
}