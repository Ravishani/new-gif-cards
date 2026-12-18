
"use client";

import React, { useState, useEffect } from "react";
import ProfileSidebar from "./ProfileSidebar";
import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";

export default function ProfileLayout({ children }) {
    const [mobileMenu, setMobileMenu] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        setMobileMenu(false);
    }, [pathname]);

    return (
        <div className="min-h-screen w-full overflow-x-clip bg-[#fffdf7] font-sans text-[#192b20]">
            <div className="mx-auto flex min-h-screen w-full max-w-[1600px]">

                <ProfileSidebar
                    mobileOpen={mobileMenu}
                    onClose={() => setMobileMenu(false)}
                />

                <div className="flex min-h-screen min-w-0 flex-1 flex-col">

                    <header className="sticky top-0 z-40 flex h-[58px] w-full shrink-0 items-center justify-between border-b border-[#eee8dc] bg-[#fffdf7]/95 px-4 backdrop-blur lg:hidden">

                        <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#51232d] text-sm font-bold text-white">
                                T
                            </div>

                            <span className="text-[15px] font-bold tracking-tight text-[#51232d]">
                                TRANZIFT<span className="text-[#b89559]">.</span>
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() => setMobileMenu(true)}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#e9e1d5] bg-white text-[#51232d] transition hover:bg-[#f5f0e7]"
                            aria-label="Open navigation"
                        >
                            <Menu size={19} />
                        </button>
                    </header>

                    <main className="min-h-0 min-w-0 w-full flex-1 px-3 py-4 sm:px-5 sm:py-6 md:px-7 lg:px-8 lg:py-8 xl:px-12">
                        {children}
                    </main>

                </div>
            </div>
        </div>
    );
}
