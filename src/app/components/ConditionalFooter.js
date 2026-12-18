
"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import Footer from "../layouts/footer";

function FooterContent() {
    const pathname = usePathname();

    if (pathname?.startsWith("/admin")) {
        return null;
    }

    return <Footer />;
}

export default function ConditionalFooter() {
    return (
        <Suspense fallback={null}>
            <FooterContent />
        </Suspense>
    );
}
