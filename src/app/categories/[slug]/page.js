
import { Suspense } from "react";
import CategoryPageClient from "./CategoryPageClient";

function CategoryLoading() {
    return (
        <main className="min-h-screen bg-[#FDFBF8] px-4 py-10">
            <div className="mx-auto max-w-[1400px] animate-pulse">
                <div className="h-5 w-40 rounded bg-[#EAE3D8]" />

                <div className="mt-6 h-44 rounded-2xl bg-[#51232D]/10" />

                <div className="mt-8 h-7 w-48 rounded bg-[#EAE3D8]" />

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {Array.from({ length: 10 }).map((_, index) => (
                        <div
                            key={index}
                            className="rounded-2xl border border-[#EAE3D8] bg-white p-3"
                        >
                            <div className="h-36 rounded-xl bg-[#F0ECE5]" />
                            <div className="mt-4 h-3 w-3/4 rounded bg-[#EAE3D8]" />
                            <div className="mt-3 h-3 w-1/3 rounded bg-[#EAE3D8]" />
                        </div>
                    ))}
                </div>
            </div>
        </main>
    );
}

async function CategoryRoute({ params }) {
    const { slug } = await params;

    return <CategoryPageClient slug={slug} />;
}

export default function CategoryPage({ params }) {
    return (
        <Suspense fallback={<CategoryLoading />}>
            <CategoryRoute params={params} />
        </Suspense>
    );
}
