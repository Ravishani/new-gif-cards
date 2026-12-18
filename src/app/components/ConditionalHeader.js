"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import Header from "../layouts/header";

function HeaderContent() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return <Header />;
}

export default function ConditionalHeader() {
  return (
    <Suspense fallback={null}>
      <HeaderContent />
    </Suspense>
  );
}