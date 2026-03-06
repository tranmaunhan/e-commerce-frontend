'use client'
import Product_Card from "../../_components/Product_Card"
import { useEffect, useState, useMemo } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight, faBoxOpen } from '@fortawesome/free-solid-svg-icons';

// Khấu hình URL gọi tới API Spring Boot của bạn
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
const IMAGE_ROUTE = `${BASE_URL}/public/products/image/`;

const PRODUCTS_PER_PAGE = 8;

const ProductSkeleton = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-pulse">
        <div className="w-full h-56 bg-gray-200"></div>
        <div className="p-4 space-y-3">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            <div className="flex gap-2 pt-2">
                <div className="h-6 bg-gray-200 rounded w-24"></div>
                <div className="h-4 bg-gray-200 rounded w-16"></div>
            </div>
        </div>
    </div>
);

const ProductContainer = ({ filteredProducts, isLoading = false }) => {
    const [currentPage, setCurrentPage] = useState(1);

    // Đảm bảo dữ liệu luôn là mảng
    const safeProducts = useMemo(() => filteredProducts || [], [filteredProducts]);

    // Tính toán phân trang
    const totalPage = Math.ceil(safeProducts.length / PRODUCTS_PER_PAGE) || 1;

    // Reset về trang 1 khi danh sách sản phẩm thay đổi (lọc/sắp xếp)
    useEffect(() => {
        setCurrentPage(1);
    }, [safeProducts]);

    // Lấy danh sách sản phẩm cho trang hiện tại
    const displayedProducts = useMemo(() => {
        const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
        return safeProducts.slice(startIndex, startIndex + PRODUCTS_PER_PAGE);
    }, [currentPage, safeProducts]);

    const handlePrevPage = (e) => {
        e.preventDefault();
        if (currentPage > 1) {
            setCurrentPage(prev => prev - 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleNextPage = (e) => {
        e.preventDefault();
        if (currentPage < totalPage) {
            setCurrentPage(prev => prev + 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    return (
        <div className="w-full min-h-screen flex flex-col">
            {isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 px-4 pt-6">
                    {[...Array(PRODUCTS_PER_PAGE)].map((_, i) => <ProductSkeleton key={i} />)}
                </div>
            ) : (
                <>
                    {/* Danh sách sản phẩm */}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 px-4 pt-6 bg-white">
                        {displayedProducts.map((product) => (
                            <Product_Card
                                key={product.productId}
                                productId={product.productId}
                                productName={product.productName}
                                price={product.price}
                                image={product.image}
                                specialPrice={product.specialPrice}
                                discount={product.discount}
                                quantity={product.quantity}
                                // Nối chuỗi tên file vào route Spring Boot
                                thumbnail={`${IMAGE_ROUTE}${product.image}`}
                            />
                        ))}
                    </div>

                    {/* Trường hợp không có dữ liệu */}
                    {safeProducts.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-32 text-gray-400">
                            <FontAwesomeIcon icon={faBoxOpen} className="text-5xl mb-4 opacity-20" />
                            <p className="text-lg">Không tìm thấy sản phẩm nào phù hợp</p>
                        </div>
                    )}

                    {/* Thanh phân trang */}
                    {totalPage > 1 && (
                        <div className="flex justify-center items-center mt-12 mb-10 gap-4">
                            <button
                                onClick={handlePrevPage}
                                disabled={currentPage === 1}
                                className={`w-10 h-10 flex items-center justify-center rounded-full border transition-all
                                    ${currentPage === 1
                                        ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                                        : 'border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white shadow-sm'}`}
                            >
                                <FontAwesomeIcon icon={faChevronLeft} />
                            </button>

                            <div className="flex items-center text-sm font-semibold">
                                <span className="text-blue-600 px-3 py-1 bg-blue-50 rounded-lg">
                                    {currentPage}
                                </span>
                                <span className="mx-2 text-gray-400">/</span>
                                <span className="text-gray-500">{totalPage}</span>
                            </div>

                            <button
                                onClick={handleNextPage}
                                disabled={currentPage === totalPage}
                                className={`w-10 h-10 flex items-center justify-center rounded-full border transition-all
                                    ${currentPage === totalPage
                                        ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                                        : 'border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white shadow-sm'}`}
                            >
                                <FontAwesomeIcon icon={faChevronRight} />
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default ProductContainer;