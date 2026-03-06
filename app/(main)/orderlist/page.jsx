'use client';
import React, { useEffect, useState } from 'react';
import {
    Package,
    CreditCard,
    Clock,
    ChevronDown,
    ChevronUp,
    Wallet,
    ShoppingBag,
} from 'lucide-react';
import axios from 'axios';

const API_HOST = process.env.NEXT_PUBLIC_API_URL;

const OrderList = () => {
    const [expandedOrder, setExpandedOrder] = useState(null);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userInfo, setUserInfo] = useState(null);
    const [userEmail, setUserEmail] = useState('');

    useEffect(() => {
        const userInfoStr = localStorage.getItem("user_info");
        if (!userInfoStr) {
            setLoading(false);
            return;
        }
        const parsed = JSON.parse(userInfoStr);
        setUserInfo(parsed);
        setUserEmail(parsed.email);
    }, []);

    useEffect(() => {
        if (!userEmail) return;

        const fetchOrders = async () => {
            try {
                setLoading(true);
                const res = await axios.get(`${API_HOST}/public/users/${userEmail}/orders`);
                const orderList = res.data || [];

                orderList.sort(
                    (a, b) => new Date(b.orderDate) - new Date(a.orderDate)
                );

                setOrders(orderList);
            } catch (err) {
                console.error("Lỗi lấy đơn:", err);
                setOrders([]);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [userEmail]);

    const formatCurrency = (amount) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);

    const formatDate = (dateString) =>
        new Intl.DateTimeFormat('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        }).format(new Date(dateString));

    const toggleOrder = (orderId) => {
        setExpandedOrder(expandedOrder === orderId ? null : orderId);
    };
    const calculateOrderTotal = (orderItems) => {
        if (!orderItems || orderItems.length === 0) return 0;

        return orderItems.reduce((sum, item) => {
            const price = item.orderedProductPrice || 0;
            const qty = item.quantity || 1;
            return sum + price * qty;
        }, 0);
    };


    const getPaymentMethodInfo = (method) => {
        switch (method) {
            case 'paymentMethodCOD':
                return { text: 'Thanh toán khi nhận hàng (COD)', icon: Wallet };
            default:
                return { text: 'Thanh toán online', icon: CreditCard };
        }
    };

    if (!userInfo) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>Vui lòng đăng nhập</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>Đang tải đơn hàng...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4">
            <div className="max-w-5xl mx-auto">
                <h1 className="text-2xl font-bold flex items-center gap-3 mb-8">
                    <ShoppingBag className="w-8 h-8 text-blue-600" />
                    Đơn hàng của tôi
                </h1>

                <div className="space-y-6">
                    {orders.map((order) => {
                        const paymentMethod = getPaymentMethodInfo(order.payment?.paymentMethod);
                        const PaymentIcon = paymentMethod.icon;

                        return (
                            <div
                                key={order.orderId}
                                className="bg-white rounded-xl shadow border overflow-hidden"
                            >
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                                <Package className="w-6 h-6 text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="text-lg font-bold">
                                                    Mã đơn: {order.orderId}
                                                </p>
                                                <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                                                    <Clock className="w-4 h-4" />
                                                    {formatDate(order.orderDate)}
                                                </p>
                                            </div>
                                        </div>

                                        <span className="px-4 py-1.5 rounded-full bg-blue-500 text-white text-sm">
                                            {order.orderStatus}
                                        </span>
                                    </div>

                                    <div className="flex justify-between items-center py-4 border-t">
                                        <div className="flex items-center gap-4 text-gray-600">
                                            <PaymentIcon className="w-5 h-5" />
                                            <span>{paymentMethod.text}</span>
                                            <span>•</span>
                                            <span>{order.orderItems.length} sản phẩm</span>
                                        </div>

                                        <div className="text-right">
                                            <p className="text-sm text-gray-500">Tổng tiền</p>
                                            <p className="text-2xl font-bold text-blue-600">
                                                {formatCurrency(calculateOrderTotal(order.orderItems))}
                                            </p>

                                        </div>
                                    </div>

                                    <button
                                        onClick={() => toggleOrder(order.orderId)}
                                        className="w-full mt-4 py-3 bg-gray-100 rounded-lg flex justify-center gap-2"
                                    >
                                        {expandedOrder === order.orderId ? 'Thu gọn' : 'Xem chi tiết'}
                                        {expandedOrder === order.orderId ? <ChevronUp /> : <ChevronDown />}
                                    </button>
                                </div>

                                {expandedOrder === order.orderId && (
                                    <div className="border-t bg-gray-50 p-6 space-y-4">
                                        {order.orderItems.map((item) => (
                                            <div
                                                key={item.orderItemId}
                                                className="flex gap-4 bg-white p-4 rounded-lg shadow"
                                            >
                                                <img
                                                    src={`${API_HOST}/public/products/image/${item.product.image}`}
                                                    className="w-24 h-24 object-cover rounded"
                                                />

                                                <div className="flex-1">
                                                    <p className="font-semibold">
                                                        {item.product.productName}
                                                    </p>
                                                    <p className="text-sm text-gray-600">
                                                        SL: {item.quantity} × {formatCurrency(item.orderedProductPrice)}
                                                    </p>
                                                </div>

                                                <p className="font-bold">
                                                    {formatCurrency(item.quantity * item.orderedProductPrice)}
                                                </p>
                                            </div>
                                        ))}

                                        <div className="flex justify-between pt-4 border-t">
                                            <span className="font-semibold">Tổng cộng</span>
                                            <span className="font-bold text-blue-600 text-xl">
                                                {formatCurrency(order.totalAmount)}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {orders.length === 0 && (
                    <div className="bg-white p-20 text-center rounded-xl shadow">
                        <Package className="w-20 h-20 text-gray-300 mx-auto mb-6" />
                        <p>Chưa có đơn hàng</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderList;
