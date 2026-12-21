
"use client";

import { useEffect } from "react";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = API_BASE.endsWith("/api")
    ? API_BASE
    : `${API_BASE}/api`;

const API_ORIGIN = API_URL.replace(/\/api$/, "");

const getImageUrl = (path) => {
    if (!path || typeof path !== "string") return "";

    if (/^https?:\/\//i.test(path)) {
        return path;
    }

    return `${API_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
};

const setMetaTag = (name, content) => {
    if (!content) return;

    let element = document.querySelector(
        `meta[name="${name}"]`
    );

    if (!element) {
        element = document.createElement("meta");
        element.name = name;
        document.head.appendChild(element);
    }

    element.content = content;
};

const setLinkTag = (rel, href) => {
    if (!href) return;

    let element = document.querySelector(
        `link[rel="${rel}"]`
    );

    if (!element) {
        element = document.createElement("link");
        element.rel = rel;
        document.head.appendChild(element);
    }

    element.href = href;
};

export default function SiteSettings() {
    useEffect(() => {
        let active = true;

        const loadSettings = async () => {
            try {
                const response = await fetch(
                    `${API_URL}/site-settings`,
                    {
                        method: "GET",
                        cache: "no-store",
                        headers: {
                            Accept: "application/json",
                        },
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        `Site settings API failed: ${response.status}`
                    );
                }

                const result = await response.json();

                if (!active || result?.success === false) {
                    return;
                }

                const settings =
                    result?.data?.settings ||
                    result?.data?.siteSettings ||
                    result?.data ||
                    result?.settings ||
                    {};

                if (!active) return;

                const siteName = settings.siteName || "Gift Card";
                const tagline =
                    settings.tagline ||
                    "Discover thoughtful gifting experiences.";

                document.title = siteName;

                setMetaTag("description", tagline);
                setMetaTag("og:title", siteName);
                setMetaTag("og:description", tagline);
                setMetaTag("og:site_name", siteName);

                if (settings.logo) {
                    const logoUrl = getImageUrl(settings.logo);

                    setMetaTag("og:image", logoUrl);
                    setLinkTag("apple-touch-icon", logoUrl);
                }

                if (settings.favicon) {
                    const faviconUrl = getImageUrl(settings.favicon);

                    setLinkTag("icon", faviconUrl);
                    setLinkTag("shortcut icon", faviconUrl);
                }
            } catch (error) {
                if (active) {
                    console.error(
                        "Site settings loading error:",
                        error
                    );
                }
            }
        };

        loadSettings();

        return () => {
            active = false;
        };
    }, []);

    return null;
}
