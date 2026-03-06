"use client";

import React, { useEffect } from "react";
import { CheckCircle } from "lucide-react";

export default function PaymentSuccessModal({ show, onClose }) {
    useEffect(() => {
        if (show) {
            const timer = setTimeout(() => {
                onClose();
            }, 3000); 

            return () => clearTimeout(timer);
        }
    }, [show, onClose]);

    if (!show) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-[90%] max-w-md text-center animate-fadeIn">
                <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Thanh toán thành công!</h2>
                <p className="text-gray-600 mb-4">
                    Cảm ơn bạn! Đơn hàng của bạn đã được xác nhận và đang được xử lý.
                </p>
                <button
                    onClick={onClose}
                    className="bg-green-500 hover:bg-green-600 text-white font-semibold px-5 py-2 rounded-lg shadow transition-colors"
                >
                    Đóng
                </button>
            </div>
        </div>
    );
}
