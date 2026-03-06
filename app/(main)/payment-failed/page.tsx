"use client";

import { useSearchParams, useRouter } from "next/navigation";

export default function PaymentFailed() {
    const params = useSearchParams();
    const router = useRouter();

    const cartId = params.get("cartId");

    return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4">
            <h1 className="text-xl text-red-600 font-bold">
                Thanh toán thất bại
            </h1>
            <button
                onClick={() => router.push(`/checkout?cartId=${cartId}`)}
                className="px-6 py-3 bg-blue-600 text-white rounded"
            >
                Thanh toán lại
            </button>
        </div>
    );
}
