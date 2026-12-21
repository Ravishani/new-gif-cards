
"use client";

import { useCallback, useEffect } from "react";

const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = API_BASE.endsWith("/api")
    ? API_BASE
    : `${API_BASE}/api`;

const DEFAULT_COLORS = {
    primaryColor: "#51232D",
    secondaryColor: "#B89559",
    accentColor: "#DCC18F",
    backgroundColor: "#F8F5EF",
    surfaceColor: "#FFFFFF",
    textColor: "#35151D",
};

const normalizeColor = (value, fallback) => {
    if (typeof value !== "string") return fallback;

    const color = value.trim();

    if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
        return color.toUpperCase();
    }

    if (/^#[0-9A-Fa-f]{3}$/.test(color)) {
        return (
            "#" +
            color
                .slice(1)
                .split("")
                .map((character) => character + character)
                .join("")
        ).toUpperCase();
    }

    return fallback;
};

const applyWebsiteColors = (settings = {}) => {
    if (typeof document === "undefined") return;

    const root = document.documentElement;

    const colors = Object.fromEntries(
        Object.entries(DEFAULT_COLORS).map(([key, fallback]) => [
            key,
            normalizeColor(settings[key], fallback),
        ])
    );

    Object.entries(colors).forEach(([key, value]) => {
        root.style.setProperty(
            `--website-${key.replace("Color", "").replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`,
            value
        );
    });

    root.style.setProperty("--header-bg", colors.surfaceColor);
    root.style.setProperty("--header-text", colors.textColor);
    root.style.setProperty("--header-primary", colors.primaryColor);
    root.style.setProperty("--header-secondary", colors.secondaryColor);
    root.style.setProperty("--header-accent", colors.accentColor);

    root.style.setProperty(
        "--header-border",
        `color-mix(in srgb, ${colors.textColor} 12%, ${colors.surfaceColor})`
    );

    root.style.setProperty(
        "--header-muted",
        `color-mix(in srgb, ${colors.textColor} 55%, ${colors.surfaceColor})`
    );

    root.style.setProperty(
        "--header-soft",
        `color-mix(in srgb, ${colors.primaryColor} 6%, ${colors.surfaceColor})`
    );

    root.style.setProperty(
        "--header-hover",
        `color-mix(in srgb, ${colors.secondaryColor} 12%, ${colors.surfaceColor})`
    );

    root.style.setProperty("color-scheme", "light");
};

export default function WebsiteThemeProvider({ children }) {
    const loadWebsiteColors = useCallback(async () => {
        try {
            const response = await fetch(`${API_URL}/website-colors`, {
                method: "GET",
                cache: "no-store",
                headers: {
                    Accept: "application/json",
                },
            });

            const result = await response.json();

            if (!response.ok || result?.success === false) {
                throw new Error(
                    result?.message || "Unable to load website colors."
                );
            }

            const settings =
                result?.data?.settings ||
                result?.data?.websiteColors ||
                result?.settings ||
                result?.websiteColors ||
                result?.data ||
                result;

            applyWebsiteColors(settings);
        } catch (error) {
            console.error("Website theme loading error:", error);
        }
    }, []);

    useEffect(() => {
        loadWebsiteColors();

        const handleColorsUpdated = () => {
            loadWebsiteColors();
        };

        window.addEventListener(
            "websiteColorsUpdated",
            handleColorsUpdated
        );

        return () => {
            window.removeEventListener(
                "websiteColorsUpdated",
                handleColorsUpdated
            );
        };
    }, [loadWebsiteColors]);

    return children;
}
