"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import {
    Package,
    MapPin,
    CreditCard,
    CheckCircle,
} from "lucide-react";

const API_HOST = process.env.NEXT_PUBLIC_API_URL;
const VNPAY = "http://localhost:3003";

export default function OrderConfirmation() {
    const router = useRouter();
    const userId = Cookies.get("__user_id");

    const [orderData, setOrderData] = useState([]);
    const [userInfo, setUserInfo] = useState(null);
    const [selectedPayment, setSelectedPayment] = useState("cod");
    const [isLoading, setIsLoading] = useState(false);
    const [loadingCart, setLoadingCart] = useState(true);

    /* ======================
        LOAD USER INFO
    ====================== */
    useEffect(() => {
        try {
            const stored = localStorage.getItem("user_info");
            if (stored) {
                setUserInfo(JSON.parse(stored));
            }
        } catch (err) {
            console.error("Lỗi parse user_info", err);
        }
    }, []);

    /* ======================
        LOAD CART
    ====================== */
    useEffect(() => {
        if (!userInfo?.userId) return;

        const fetchCart = async () => {
            try {
                const res = await axios.get(
                    `${API_HOST}/public/users/${userInfo.userId}/cart`
                );
                console.log(res.data);

                const cart = res.data;

                const products = cart.products.map((item) => ({
                    productId: item.productId,
                    name: item.productName,
                    price: item.price,
                    quantity: item.quantity,
                    thumbnail: `${API_HOST}/public/products/image/${item.image}`,
                }));

                setOrderData(products);
            } catch (err) {
                console.error("Lỗi lấy giỏ hàng:", err);
            } finally {
                setLoadingCart(false);
            }
        };

        fetchCart();
    }, [userInfo]);

    /* ======================
        CALCULATE
    ====================== */
    const calculateTotal = () =>
        orderData.reduce((sum, p) => sum + p.price * p.quantity, 0);

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
        }).format(amount);

    const shippingFee = 0;
    const total = calculateTotal() + shippingFee;

    /* ======================
        HANDLE ORDER
    ====================== */
    const handleOrders = async () => {
        if (!userInfo || !userInfo?.userId) {
            alert("Thiếu thông tin người dùng");
            return;
        }

        try {
            setIsLoading(true);

            // 👉 VNPAY
            if (selectedPayment === "vnpay") {
                const res = await axios.get(`${VNPAY}/payment`, {
                    params: {
                        cartId: userInfo?.userId,
                        email: userInfo.email,
                        amount: total,
                    },
                });

                if (res.data?.url) {
                    window.location.href = res.data.url;
                }
                return;
            }

            // 👉 COD
            await axios.post(
                `${API_HOST}/public/users/${userInfo.email}/carts/${userId}/payments/paymentMethodCOD/order`
            );

            router.push("/orderlist");
        } catch (err) {
            console.error("Lỗi tạo đơn:", err);
            alert("Không thể tạo đơn hàng");
        } finally {
            setIsLoading(false);
        }
    };

    /* ======================
        RENDER
    ====================== */
    if (loadingCart) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                Đang tải giỏ hàng...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="max-w-3xl mx-auto">
                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                    <div className="bg-blue-600 text-white p-6 flex items-center gap-3">
                        <CheckCircle className="w-8 h-8" />
                        <h1 className="text-2xl font-bold">Xác Nhận Đơn Hàng</h1>
                    </div>

                    <div className="p-6 space-y-6">
                        {/* PRODUCTS */}
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <Package className="w-5 h-5 text-blue-600" />
                                <h2 className="text-lg font-semibold">Sản phẩm</h2>
                            </div>

                            {orderData.map((p, i) => (
                                <div
                                    key={i}
                                    className="flex gap-4 bg-gray-50 p-4 rounded-lg mb-3"
                                >
                                    <img
                                        src={p.thumbnail}
                                        alt={p.name}
                                        className="w-16 h-16 object-cover rounded"
                                    />
                                    <div className="flex-1">
                                        <h3 className="font-medium">{p.name}</h3>
                                        <p className="text-sm text-gray-600">
                                            SL: {p.quantity}
                                        </p>
                                    </div>
                                    <div className="font-semibold">
                                        {formatCurrency(p.price * p.quantity)}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* ADDRESS */}
                        {userInfo && (
                            <div>
                                <div className="flex items-center gap-2 mb-4">
                                    <MapPin className="w-5 h-5 text-blue-600" />
                                    <h2 className="text-lg font-semibold">
                                        Địa chỉ giao hàng
                                    </h2>
                                </div>

                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <p className="font-medium">{userInfo.fullName}</p>
                                    <p>{userInfo.address}</p>
                                    <p>ĐT: {userInfo.phone}</p>
                                </div>
                            </div>
                        )}

                        {/* PAYMENT */}
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <CreditCard className="w-5 h-5 text-blue-600" />
                                <h2 className="text-lg font-semibold">
                                    Phương thức thanh toán
                                </h2>
                            </div>

                            <label className="flex gap-3 mb-2 cursor-pointer">
                                <input
                                    type="radio"
                                    checked={selectedPayment === "cod"}
                                    onChange={() => setSelectedPayment("cod")}
                                />
                                COD
                            </label>

                            <label className="flex gap-3 cursor-pointer">
                                <input
                                    type="radio"
                                    checked={selectedPayment === "vnpay"}
                                    onChange={() => setSelectedPayment("vnpay")}
                                />
                                VNPAY
                            </label>
                        </div>

                        {/* TOTAL */}
                        <div className="bg-blue-50 p-5 rounded-lg flex justify-between font-bold">
                            <span>Tổng cộng</span>
                            <span className="text-blue-600">
                                {formatCurrency(total)}
                            </span>
                        </div>

                        {/* ACTION */}
                        <div className="flex gap-4">
                            <button
                                onClick={() => router.back()}
                                className="flex-1 py-3 bg-gray-200 rounded-lg"
                            >
                                Quay lại
                            </button>
                            <button
                                onClick={handleOrders}
                                disabled={isLoading}
                                className="flex-1 py-3 bg-blue-600 text-white rounded-lg disabled:opacity-50"
                            >
                                {isLoading ? "Đang xử lý..." : "Đặt hàng"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
