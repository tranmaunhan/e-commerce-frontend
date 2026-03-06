"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import axios from "axios";

const API_HOST = process.env.NEXT_PUBLIC_API_URL;

export default function PaymentSuccess() {
    const params = useSearchParams();
    const router = useRouter();

    const cartId = params.get("cartId");
    const email = params.get("email");
    const amount = params.get("amount");

    useEffect(() => {
        if (!cartId || !email || !amount) return;

        const createOrder = async () => {
            try {
                await axios.post(
                    `${API_HOST}/public/users/${email}/carts/${cartId}/payments/paymentMethodVNPAY/order`,
                    { amount }
                );

                // 👉 Xong thì chuyển sang danh sách đơn
                router.replace("/orderlist");
            } catch (err) {
                console.error("Tạo đơn thất bại", err);
            }
        };

        createOrder();
    }, [cartId, email, amount]);

    return (
        <div className="min-h-screen flex items-center justify-center">
            <h1 className="text-xl font-semibold text-green-600">
                Thanh toán thành công, đang xử lý đơn hàng...
            </h1>
        </div>
    );
}
