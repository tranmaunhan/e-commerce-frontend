'use client'
import productAPI from '../../../_axiosClient/poductAPI';
import { useParams } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ShoppingCart, ShieldCheck, Truck, RefreshCcw } from 'lucide-react';
import Image from 'next/image';

const ProductDetailPage = () => {
    const params = useParams();
    const slug = params.slug; // Giả định slug chính là productId hoặc identifier
    const [product, setProduct] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Cấu hình URL cho ảnh từ Spring Boot
    const IMAGE_BASE_URL = `${process.env.NEXT_PUBLIC_API_URL}/public/products/image/`;

    useEffect(() => {
        const fetchProductData = async () => {
            setIsLoading(true);
            try {
                const rs = await productAPI.fech_defaut(slug);
                // Dựa trên cấu trúc bạn đưa ra: { productId, productName, image, ... }
                setProduct(rs.data || rs);
            } catch (e) {
                console.error("Failed to fetch product data:", e);
            } finally {
                setIsLoading(false);
            }
        };
        if (slug) fetchProductData();
    }, [slug]);

    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
        }).format(price || 0);
    };

    if (isLoading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        </div>
    );

    if (!product) return (
        <div className="min-h-screen flex items-center justify-center">
            <p className="text-gray-500">Không tìm thấy sản phẩm.</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 pb-12">
            {/* Breadcrumb */}
            <div className="bg-white border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <nav className="flex text-sm text-gray-500 space-x-2">
                        <a href="/" className="hover:text-blue-600 transition-colors">Trang chủ</a>
                        <span>/</span>
                        <a href="/products" className="hover:text-blue-600 transition-colors">Sản phẩm</a>
                        <span>/</span>
                        <span className="text-gray-900 font-medium line-clamp-1">{product.productName}</span>
                    </nav>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-gray-100">

                    {/* Left: Image Section */}
                    <div className="space-y-4">
                        <div className="relative aspect-square bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 group">
                            <Image
                                src={`${IMAGE_BASE_URL}${product.image}`}
                                alt={product.productName}
                                fill
                                className="object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                                priority
                            />

                            {product.discount > 0 && (
                                <div className="absolute top-6 left-6 bg-red-600 text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-lg">
                                    Tiết kiệm {product.discount}%
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right: Product Info */}
                    <div className="flex flex-col">
                        <div className="mb-6">
                            <span className="text-blue-600 text-sm font-bold tracking-widest uppercase">Chính hãng</span>
                            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-2 mb-4 leading-tight">
                                {product.productName}
                            </h1>
                            <p className="text-gray-500 leading-relaxed italic">
                                {product.description || "Chưa có mô tả chi tiết cho sản phẩm này."}
                            </p>
                        </div>

                        {/* Price Card */}
                        <div className="bg-gray-50 rounded-2xl p-6 mb-8 border border-gray-100">
                            <div className="flex items-baseline space-x-4">
                                <span className="text-4xl font-black text-red-600">
                                    {formatPrice(product.specialPrice || product.price)}
                                </span>
                                {product.specialPrice < product.price && (
                                    <span className="text-xl text-gray-400 line-through decoration-gray-300">
                                        {formatPrice(product.price)}
                                    </span>
                                )}
                            </div>
                            <div className="mt-3 flex items-center text-sm">
                                <div className={`h-2 w-2 rounded-full mr-2 ${product.quantity > 0 ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                <span className={product.quantity > 0 ? 'text-green-600 font-medium' : 'text-red-500 font-medium'}>
                                    {product.quantity > 0 ? `Còn hàng (${product.quantity} sản phẩm)` : 'Hết hàng'}
                                </span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row gap-4 mb-10">
                            <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2">
                                <ShoppingCart size={20} />
                                Thêm vào giỏ hàng
                            </button>
                            <button className="flex-1 bg-white border-2 border-gray-200 hover:border-blue-600 hover:text-blue-600 text-gray-900 px-8 py-4 rounded-xl font-bold transition-all">
                                Mua ngay
                            </button>
                        </div>

                        {/* Trust Badges */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-8 border-t border-gray-100">
                            <div className="flex items-center space-x-3 text-sm text-gray-600">
                                <ShieldCheck className="text-blue-500" size={24} />
                                <span>Bảo hành 12 tháng</span>
                            </div>
                            <div className="flex items-center space-x-3 text-sm text-gray-600">
                                <Truck className="text-blue-500" size={24} />
                                <span>Giao hàng miễn phí</span>
                            </div>
                            <div className="flex items-center space-x-3 text-sm text-gray-600">
                                <RefreshCcw className="text-blue-500" size={24} />
                                <span>Đổi trả 30 ngày</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetailPage;