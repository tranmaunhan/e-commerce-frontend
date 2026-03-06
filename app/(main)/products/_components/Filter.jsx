'use client'
import { useState } from 'react'

const Filter = ({ onFilterChange, categories = [] }) => {
    const MAX_PRICE = 50000000;

    const [selectedCategories, setSelectedCategories] = useState([])
    const [priceRange, setPriceRange] = useState({ min: 0, max: MAX_PRICE })
    const [sortBy, setSortBy] = useState('');

    const sortOptions = [
        { value: '', label: 'Mặc định' },
        { value: 'newest', label: 'Mới nhất → Cũ nhất' },
        { value: 'price_low', label: 'Giá thấp → Giá cao' },
        { value: 'price_high', label: 'Giá cao → Giá thấp' },
        { value: 'discount', label: 'Đang giảm giá nhiều nhất' }
    ];

    const triggerFilterChange = (currentCategories, currentPriceRange, currentSort) => {
        if (onFilterChange) {
            onFilterChange({
                categories: currentCategories,
                priceRange: currentPriceRange,
                sortBy: currentSort
            })
        }
    }

    const handleCategoryChange = (id) => {
        const updatedCategories = selectedCategories.includes(id)
            ? selectedCategories.filter(s => s !== id)
            : [...selectedCategories, id]

        setSelectedCategories(updatedCategories)
        triggerFilterChange(updatedCategories, priceRange, sortBy);
    }

    const handlePriceChange = (type, value) => {
        const intValue = parseInt(value);
        if (isNaN(intValue)) return;

        let newPriceRange = { ...priceRange, [type]: intValue }

        if (type === 'min' && intValue > newPriceRange.max) newPriceRange.max = intValue;
        if (type === 'max' && intValue < newPriceRange.min) newPriceRange.min = intValue;

        setPriceRange(newPriceRange);
        triggerFilterChange(selectedCategories, newPriceRange, sortBy);
    }

    const handleSortChange = (value) => {
        setSortBy(value);
        triggerFilterChange(selectedCategories, priceRange, value);
    }

    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price)
    }

    const handleResetFilter = () => {
        const defaultPrice = { min: 0, max: MAX_PRICE };
        setSelectedCategories([]);
        setPriceRange(defaultPrice);
        setSortBy('');
        triggerFilterChange([], defaultPrice, '');
    }

    return (
        <aside className="basis-2/12 w-full h-[calc(100dvh-90px)] bg-white rounded-xl overflow-y-auto shadow-sm border border-gray-100 sticky top-[70px]">
            <div className="p-4 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                    </svg>
                    Bộ lọc
                </h2>
            </div>

            {/* Sắp xếp */}
            <div className="p-4 border-b border-gray-100">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Sắp xếp theo</label>
                <select
                    value={sortBy}
                    onChange={(e) => handleSortChange(e.target.value)}
                    className="w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                >
                    {sortOptions.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                </select>
            </div>

            <div className="p-4 border-b border-gray-100">
                <label className="block text-sm font-semibold text-gray-700 mb-3">Danh mục sản phẩm</label>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                    {categories && categories.length > 0 ? (
                        categories.map((cat) => (
                            <label key={cat.categoryId} className="flex items-center group cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={selectedCategories.includes(cat.categoryId)}
                                    onChange={() => handleCategoryChange(cat.categoryId)}
                                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 transition-colors"
                                />
                                <span className="ml-3 text-sm text-gray-600 group-hover:text-blue-600 transition-colors">
                                    {cat.categoryName}
                                </span>
                            </label>
                        ))
                    ) : (
                        <p className="text-xs text-gray-400 italic">Không có danh mục nào</p>
                    )}
                </div>
            </div>

            <div className="p-4 border-b border-gray-100">
                <label className="block text-sm font-semibold text-gray-700 mb-4">Khoảng giá</label>
                <div className="space-y-6">
                    <div className="space-y-2">
                        <div className="flex justify-between text-[11px] text-gray-500 uppercase font-bold tracking-wider">
                            <span>Từ</span>
                            <span className="text-blue-600">{formatPrice(priceRange.min)}</span>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max={MAX_PRICE}
                            step="500000"
                            value={priceRange.min}
                            onChange={(e) => handlePriceChange('min', e.target.value)}
                            className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between text-[11px] text-gray-500 uppercase font-bold tracking-wider">
                            <span>Đến</span>
                            <span className="text-blue-600">{formatPrice(priceRange.max)}</span>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max={MAX_PRICE}
                            step="500000"
                            value={priceRange.max}
                            onChange={(e) => handlePriceChange('max', e.target.value)}
                            className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                    </div>
                </div>
            </div>

            <div className="p-4">
                <button
                    onClick={handleResetFilter}
                    className="w-full py-2.5 text-sm font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Đặt lại bộ lọc
                </button>
            </div>

            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #d1d5db; }
            `}</style>
        </aside>
    )
}

export default Filter;