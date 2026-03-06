'use client'

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingCart, Eye } from "lucide-react";
import { useState } from "react";
import Cookies from "js-cookie";
import cartAPI from "../../_axiosClient/cartAPI";

const Product_Card = (props) => {
    const [isFavorite, setIsFavorite] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const user_id = Cookies.get("__user_id");
    const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
    const imageSrc = `${BASE_URL}/public/products/image/${props.image}`;
    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
        }).format(price || 0);
    };
    const discountValue = props.price && props.specialPrice && props.price > props.specialPrice
        ? Math.round(((props.price - props.specialPrice) / props.price) * 100)
        : 0;

    const handleAddToCart = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        const userInfo = localStorage.getItem("user_info");

        if (!userInfo) {
            alert("Vui lòng đăng nhập!");
            return;
        }

        const parsedUser = JSON.parse(userInfo);
        const cartId = parsedUser.userId;


        if (!cartId) {
            alert("Không tìm thấy giỏ hàng!");
            return;
        }

        try {
            const quantity = 1;

            const url = `${BASE_URL}/public/carts/${cartId}/products/${props.productId}/quantity/${quantity}`;

            const rs = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
            });

            if (!rs.ok) {
                throw new Error("Add to cart failed");
            }

            const data = await rs.json();
            console.log("Đã thêm vào giỏ:", data);

            alert("Đã thêm sản phẩm vào giỏ hàng!");
        } catch (error) {
            console.error("Lỗi khi thêm vào giỏ hàng:", error);
            alert("Thêm vào giỏ hàng thất bại!");
        }
    };


    const handleToggleFavorite = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsFavorite(!isFavorite);
    };

    return (
        <Link href={`/products/${props.productId}`} className="group block">
            <div className="relative flex flex-col h-[420px] w-full bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden">
                <div className="relative h-[240px] w-full bg-gray-50 flex items-center justify-center overflow-hidden">
                    {!imageLoaded && (
                        <div className="absolute inset-0 bg-gray-200 animate-pulse" />
                    )}

                    <Image
                        src={imageSrc}
                        width={300}
                        height={240}
                        className={`h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-105 ${imageLoaded ? 'opacity-100' : 'opacity-0'
                            }`}
                        alt={props.productName || "Product Image"}
                        onLoad={() => setImageLoaded(true)}
                        unoptimized
                    />
                    {discountValue > 0 && (
                        <div className="absolute top-3 left-3 bg-red-500 text-white px-2.5 py-1 rounded-lg text-xs font-bold shadow-sm z-10">
                            -{discountValue}%
                        </div>
                    )}

                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                        <button
                            onClick={(e) => { e.preventDefault(); }}
                            className="p-3 bg-white rounded-full text-gray-700 hover:text-blue-600 shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-all duration-300"
                        >
                            <Eye size={20} />
                        </button>
                        <button
                            onClick={handleAddToCart}
                            className="p-3 bg-blue-600 rounded-full text-white hover:bg-blue-700 shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 delay-75"
                        >
                            <ShoppingCart size={20} />
                        </button>
                    </div>

                    <button
                        onClick={handleToggleFavorite}
                        className={`absolute top-3 right-3 p-2 rounded-full transition-all duration-200 shadow-sm z-20 ${isFavorite ? 'bg-red-500 text-white' : 'bg-white/80 text-gray-400 hover:text-red-500 hover:bg-white'
                            }`}
                    >
                        <Heart size={18} className={isFavorite ? 'fill-current' : ''} />
                    </button>
                </div>

                <div className="flex flex-col flex-1 p-4">
                    <h3 className="text-sm font-semibold text-gray-800 line-clamp-2 mb-2 group-hover:text-blue-600 transition-colors">
                        {props.productName}
                    </h3>

                    <div className="mt-auto space-y-2">
                        <div className="flex items-baseline gap-2 flex-wrap">
                            <span className="text-lg font-bold text-red-600">
                                {formatPrice(props.specialPrice || props.price)}
                            </span>
                            {props.specialPrice && props.price > props.specialPrice && (
                                <span className="text-xs text-gray-400 line-through">
                                    {formatPrice(props.price)}
                                </span>
                            )}
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="text-[11px]">
                                {props.quantity > 0 ? (
                                    <span className="text-green-600 bg-green-50 px-2 py-0.5 rounded-md font-medium">
                                        Còn {props.quantity} hàng
                                    </span>
                                ) : (
                                    <span className="text-red-500 bg-red-50 px-2 py-0.5 rounded-md font-medium">
                                        Hết hàng
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default Product_Card;