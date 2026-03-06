"use client";
import React, { useState, useEffect, useMemo, useRef } from 'react';
import Product_Card from './Product_Card';
import productAPI from '../../_axiosClient/poductAPI.js';

const API_HOST = process.env.NEXT_PUBLIC_API_URL
const ProductSkeleton = () => (
    <div className="flex-shrink-0 w-64 animate-pulse bg-white rounded-lg shadow-md p-4">
        <div className="bg-gray-300 h-48 rounded-md mb-4"></div>
        <div className="bg-gray-300 h-4 rounded mb-2"></div>
        <div className="bg-gray-300 h-4 rounded w-2/3 mb-2"></div>
        <div className="bg-gray-300 h-6 rounded w-1/2"></div>
    </div>
);
const ErrorMessage = ({ message, onRetry }) => (
    <div className="w-full flex flex-col items-center justify-center py-12 text-gray-500">
        <div className="text-6xl mb-4">😞</div>
        <p className="text-lg mb-4">{message}</p>
        <button
            onClick={onRetry}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
            Thử lại
        </button>
    </div>
);

const EmptyState = () => (
    <div className="w-full flex flex-col items-center justify-center py-12 text-gray-500">
        <div className="text-6xl mb-4"></div>
        <p className="text-lg">Không có sản phẩm nào trong danh mục này</p>
    </div>
);

const NavButton = ({ direction, onClick, disabled }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className={`
      absolute top-1/2 -translate-y-1/2 z-10 w-10 h-10 
      bg-white shadow-lg rounded-full flex items-center justify-center
      transition-all duration-200 hover:shadow-xl
      ${direction === 'left' ? '-left-5' : '-right-5'}
      ${disabled
                ? 'opacity-50 cursor-not-allowed text-gray-300'
                : 'text-gray-600 hover:text-blue-600 hover:scale-110'
            }
    `}
    >
        {direction === 'left' ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
        ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
        )}
    </button>
);

const ProductHome = () => {
    const [activeTab, setActiveTab] = useState('new');
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    const scrollContainerRef = useRef(null);

    // Memoized tabs configuration
    const tabs = useMemo(() => [
        { key: 'new', label: 'Sản phẩm mới', icon: '' },
        { key: 'sale', label: 'Sản phẩm giảm giá', icon: '' },
        { key: 'bestseller', label: 'Bán chạy nhất', icon: '' }
    ], []);

    // Check scroll position and update button states
    const checkScrollPosition = () => {
        const container = scrollContainerRef.current;
        if (!container) return;

        const { scrollLeft, scrollWidth, clientWidth } = container;
        setCanScrollLeft(scrollLeft > 0);
        setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    };

    // Smooth scroll function
    const smoothScroll = (direction) => {
        const container = scrollContainerRef.current;
        if (!container) return;

        const scrollAmount = 320; // Width of one product card + gap
        const currentScroll = container.scrollLeft;
        const targetScroll = direction === 'left'
            ? currentScroll - scrollAmount
            : currentScroll + scrollAmount;

        container.scrollTo({
            left: targetScroll,
            behavior: 'smooth'
        });
    };

    const fetchProducts = async (tabType) => {
        setLoading(true);
        setError(null);

        try {
            let fetchedProducts = [];

            switch (tabType) {
                case 'sale':
                    fetchedProducts = await productAPI.fechProduct_sale();
                    break;
                case 'bestseller':
                    fetchedProducts = [];
                    break;
                case 'new':
                    fetchedProducts = await productAPI.fechProduct_new();
                    break;
                default:
                    fetchedProducts = [];
            }
            console.log(fetchedProducts);

            setProducts(Array.isArray(fetchedProducts) ? fetchedProducts : []);
        } catch (err) {
            console.error("Error fetching products:", err);
            setError("Không thể tải sản phẩm. Vui lòng thử lại sau.");
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts(activeTab);
    }, [activeTab]);

    useEffect(() => {
        checkScrollPosition();

        const container = scrollContainerRef.current;
        if (container) {
            container.addEventListener('scroll', checkScrollPosition);
            // Check on resize as well
            const resizeObserver = new ResizeObserver(checkScrollPosition);
            resizeObserver.observe(container);

            return () => {
                container.removeEventListener('scroll', checkScrollPosition);
                resizeObserver.disconnect();
            };
        }
    }, [products]);

    const handleTabClick = (tabKey) => {
        if (tabKey !== activeTab) {
            setActiveTab(tabKey);
            // Reset scroll position when changing tabs
            setTimeout(() => {
                if (scrollContainerRef.current) {
                    scrollContainerRef.current.scrollLeft = 0;
                }
            }, 100);
        }
    };

    const handleRetry = () => {
        fetchProducts(activeTab);
    };

    const getTabClassName = (tabKey) => {
        const isActive = activeTab === tabKey;
        return `
      relative flex items-center gap-2 px-4 py-3 text-sm font-medium 
      transition-all duration-300 cursor-pointer select-none
      ${isActive
                ? 'text-blue-600 bg-white rounded-t-lg shadow-sm border-b-2 border-blue-500'
                : 'text-white hover:text-blue-100 hover:bg-blue-600 rounded-t-lg'
            }
    `.trim();
    };

    const renderContent = () => {
        if (loading) {
            return Array(6).fill(0).map((_, index) => (
                <ProductSkeleton key={index} />
            ));
        }

        if (error) {
            return <ErrorMessage message={error} onRetry={handleRetry} />;
        }

        if (products.length === 0) {
            return <EmptyState />;
        }

        return products.map((product, index) => (
            <div key={product.id || product.slug || index} className="flex-shrink-0 w-64">
                <Product_Card
                    slug={product.slug}
                    name={product.name}
                    price_buy={product.price_buy}
                    price_sale={product.price_sale}
                    thumbnail={API_HOST + product.thumbnail}
                />
            </div>
        ));
    };

    const showNavButtons = !loading && !error && products.length > 0;

    return (
        <div className="flex-1 bg-gray-50 rounded-lg overflow-hidden shadow-lg">
            {/* Header với tabs */}
            <div className="bg-[#1192ed] p-1">
                <div className="flex gap-1">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            className={getTabClassName(tab.key)}
                            onClick={() => handleTabClick(tab.key)}
                            disabled={loading}
                        >
                            <span className="text-lg">{tab.icon}</span>
                            <span>{tab.label}</span>
                            {activeTab === tab.key && !loading && (
                                <span className="ml-2 bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded-full">
                                    {products.length}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content area với horizontal scroll */}
            <div className="p-6 min-h-[400px]">
                <div className="relative">
                    {/* Navigation Buttons */}
                    {showNavButtons && (
                        <>
                            <NavButton
                                direction="left"
                                onClick={() => smoothScroll('left')}
                                disabled={!canScrollLeft}
                            />
                            <NavButton
                                direction="right"
                                onClick={() => smoothScroll('right')}
                                disabled={!canScrollRight}
                            />
                        </>
                    )}

                    {/* Scrollable container */}
                    <div
                        ref={scrollContainerRef}
                        className="flex gap-6 overflow-x-auto scrollbar-hide pb-4"
                        style={{
                            scrollbarWidth: 'none',
                            msOverflowStyle: 'none',
                            WebkitScrollbar: { display: 'none' }
                        }}
                    >
                        {renderContent()}
                    </div>
                </div>

                {/* Scroll indicators (dots) */}
                {showNavButtons && products.length > 0 && (
                    <div className="flex justify-center mt-4 gap-2">
                        {Array(Math.ceil(products.length / 4)).fill(0).map((_, index) => (
                            <div
                                key={index}
                                className="w-2 h-2 rounded-full bg-gray-300 transition-colors duration-200"
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Footer info */}
            {!loading && !error && products.length > 0 && (
                <div className="bg-gray-100 px-6 py-3 border-t">
                    <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-600">
                            Hiển thị {products.length} sản phẩm trong danh mục{' '}
                            <span className="font-medium">
                                {tabs.find(tab => tab.key === activeTab)?.label}
                            </span>
                        </p>
                        <p className="text-xs text-gray-500">
                            Kéo ngang hoặc dùng nút mũi tên để xem thêm →
                        </p>
                    </div>
                </div>
            )}

            {/* CSS để ẩn scrollbar */}
            <style jsx>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
        </div>
    );
};

export default ProductHome;