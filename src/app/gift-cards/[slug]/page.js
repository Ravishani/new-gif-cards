
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import ProductDetails from "./ProductDetails";

const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:5000"
).replace(/\/+$/, "");

async function getProduct(slug) {
    let response;

    try {
        response = await fetch(
            `${API_URL}/api/products/details/${encodeURIComponent(slug)}`,
            { cache: "no-store" }
        );
    } catch (error) {
        console.error("Product API connection failed:", error);
        throw new Error("Unable to connect to the backend.");
    }

    if (response.status === 404) return null;

    if (!response.ok) {
        throw new Error(`Product API failed: ${response.status}`);
    }

    const result = await response.json();

    if (!result.success || !result.data) return null;

    return result.data;
}

async function getProductCoupons(productId) {
    try {
        const response = await fetch(
            `${API_URL}/api/coupons/public?product_id=${encodeURIComponent(productId)}`,
            { cache: "no-store" }
        );

        if (!response.ok) {
            console.error("Coupon API failed:", response.status);
            return [];
        }

        const result = await response.json();

        if (!result.success || !Array.isArray(result.data)) {
            return [];
        }

        return result.data;
    } catch (error) {
        console.error("Coupon fetching failed:", error);
        return [];
    }
}

async function ProductPageContent({ params }) {
    await connection();

    const { slug } = await params;

    const product = await getProduct(slug);

    if (!product) {
        notFound();
    }

    const coupons = await getProductCoupons(product._id);

    const productWithCoupons = {
        ...product,
        offers: coupons,
    };

    return <ProductDetails product={productWithCoupons} />;
}

function ProductPageLoading() {
    return (
        <div className="min-h-screen bg-[#F8F5EF] px-4 py-12">
            <div className="mx-auto max-w-7xl animate-pulse">
                <div className="mb-8 h-4 w-48 rounded bg-gray-200" />

                <div className="grid gap-10 md:grid-cols-2">
                    <div className="aspect-square rounded-2xl bg-gray-200" />

                    <div className="space-y-5 py-4">
                        <div className="h-5 w-28 rounded bg-gray-200" />
                        <div className="h-10 w-3/4 rounded bg-gray-200" />
                        <div className="h-5 w-full rounded bg-gray-200" />
                        <div className="h-5 w-2/3 rounded bg-gray-200" />
                        <div className="h-12 w-40 rounded bg-gray-200" />
                        <div className="h-14 w-full rounded-xl bg-gray-200" />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function GiftCardDetails({ params }) {
    return (
        <Suspense fallback={<ProductPageLoading />}>
            <ProductPageContent params={params} />
        </Suspense>
    );
}
