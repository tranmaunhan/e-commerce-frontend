'use client'
import { useEffect, useState, useCallback, useMemo } from 'react';
import productAPI from '../../_axiosClient/poductAPI';
import Filter from './_components/Filter.jsx';
import ProductContainer from './_components/ProductContainer.jsx';
import CategoryAPI from "../../_axiosClient/categoryAPI";

const Product = () => {
    const [originalProducts, setOriginalProducts] = useState([]);
    const [categories, setCategories] = useState([]); 
    const [filters, setFilters] = useState({
        categories: [],
        priceRange: { min: 0, max: 50000000 },
        sortBy: ''
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const [productRes, categoryRes] = await Promise.all([
                    productAPI.fech_all(),
                    CategoryAPI.fech_categories()
                ]);
                setOriginalProducts(productRes.content || []);
                if (categoryRes && categoryRes.content) {
                    const formattedCategories = categoryRes.content.map(item => ({
                        categoryId: item.categoryId,
                        categoryName: item.categoryName
                    }));
                    setCategories(formattedCategories);
                }

            } catch (error) {
                console.error("Lỗi khi tải dữ liệu:", error);
                setOriginalProducts([]);
                setCategories([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);

    const handleFilterChange = useCallback((newFilters) => {
        setFilters(newFilters);
    }, []);
    const filteredProducts = useMemo(() => {
        if (!originalProducts || originalProducts.length === 0) return [];

        let result = [...originalProducts];
        if (filters.categories && filters.categories.length > 0) {
            result = result.filter(product =>
                filters.categories.includes(product.categoryId)
            );
        }

        const { min, max } = filters.priceRange;
        result = result.filter(product => {
            const currentPrice = product.specialPrice ?? product.price;
            return currentPrice >= min && currentPrice <= max;
        });
        if (filters.sortBy) {
            result.sort((a, b) => {
                const priceA = a.specialPrice ?? a.price;
                const priceB = b.specialPrice ?? b.price;

                switch (filters.sortBy) {
                    case 'newest':
                        return b.productId - a.productId;
                    case 'price_low':
                        return priceA - priceB;
                    case 'price_high':
                        return priceB - priceA;
                    case 'discount':
                        return (b.discount || 0) - (a.discount || 0);
                    default:
                        return 0;
                }
            });
        }

        return result;
    }, [filters, originalProducts]);

    if (isLoading) {
        return (
            <div className="flex flex-col justify-center items-center py-40 min-h-screen bg-gray-50">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                <div className="text-gray-500 font-medium animate-pulse">
                    Đang tải dữ liệu cửa hàng...
                </div>
            </div>
        );
    }

    return (
        <section className="max-w-[1440px] mx-auto flex px-4 md:px-6 py-8 bg-gray-50 min-h-screen gap-8">
            <aside className="hidden lg:block w-1/4">
                <div className="sticky top-24">
                    <Filter
                        categories={categories}
                        onFilterChange={handleFilterChange}
                    />
                </div>
            </aside>

            <main className="flex-1">
                <div className="mb-6 flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <h2 className="text-lg font-semibold text-gray-800">
                        Sản phẩm <span className="text-blue-600">({filteredProducts.length})</span>
                    </h2>
                    <div className="text-sm text-gray-400 italic lg:hidden">
                        Vuốt để xem thêm bộ lọc (Sắp có)
                    </div>
                </div>

                {filteredProducts.length > 0 ? (
                    <ProductContainer
                        filteredProducts={filteredProducts}
                        isLoading={false}
                    />
                ) : (
                    <div className="flex flex-col items-center justify-center py-32 bg-white rounded-2xl shadow-sm border border-gray-100">
                        <div className="bg-gray-50 p-6 rounded-full mb-4">
                            <svg className="w-16 h-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-gray-700 mb-2">Không tìm thấy kết quả</h3>
                        <p className="text-gray-500 mb-6">Thử thay đổi bộ lọc hoặc khoảng giá của bạn.</p>
                        <button
                            onClick={() => window.location.reload()}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md shadow-blue-200"
                        >
                            Làm mới trang
                        </button>
                    </div>
                )}
            </main>
        </section>
    );
};

export default Product;