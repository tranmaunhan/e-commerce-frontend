import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faTimes, faBoxOpen } from '@fortawesome/free-solid-svg-icons';

const SearchModal = ({ isOpen, onClose }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const modalRef = useRef(null);

    // Close modal when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (modalRef.current && !modalRef.current.contains(event.target)) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, onClose]);

    // Handle search logic
    const handleSearch = async (query) => {
        if (!query.trim()) {
            setSearchResults([]);
            return;
        }

        try {
            const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
            if (response.ok) {
                const results = await response.json();
                // Simulating search results with dummy data
                const dummyResults = [
                    { name: "Sản phẩm 1", description: "Mô tả sản phẩm 1", price: "100,000đ" },
                    { name: "Sản phẩm 2", description: "Mô tả sản phẩm 2", price: "250,000đ" },
                    { name: "Sản phẩm 3", description: "Mô tả sản phẩm 3", price: "300,000đ" },
                    { name: "Sản phẩm A", description: "Mô tả sản phẩm A", price: "450,000đ" },
                    { name: "Sản phẩm B", description: "Mô tả sản phẩm B", price: "500,000đ" },
                ].filter(p => p.name.toLowerCase().includes(query.toLowerCase()));
                setSearchResults(dummyResults);
            }
        } catch (error) {
            console.error('Search error:', error);
            setSearchResults([]);
        }
    };

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchQuery) {
                handleSearch(searchQuery);
            } else {
                setSearchResults([]);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    if (!isOpen) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center pt-20">
            <div
                ref={modalRef}
                className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 max-h-[80vh] overflow-hidden animate-in slide-in-from-top duration-300"
            >
                <div className="p-6 border-b border-gray-100">
                    <div className="flex items-center space-x-4">
                        <FontAwesomeIcon icon={faSearch} className="text-gray-400 text-xl" />
                        <input
                            type="text"
                            placeholder="Tìm kiếm sản phẩm..."
                            className="flex-1 text-lg outline-none text-gray-800"
                            autoFocus
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 text-xl"
                        >
                            <FontAwesomeIcon icon={faTimes} />
                        </button>
                    </div>
                </div>
                <div className="max-h-96 overflow-y-auto">
                    {searchQuery ? (
                        searchResults.length > 0 ? (
                            <div className="p-4">
                                {searchResults.map((result, index) => (
                                    <Link
                                        key={index}
                                        href={`/products/${result.name.replace(/\s/g, '-')}`} // Example URL
                                        onClick={onClose}
                                        className="flex items-center space-x-4 p-3 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
                                    >
                                        <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                                            <FontAwesomeIcon icon={faBoxOpen} className="text-gray-500" />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-gray-800">{result.name}</h4>
                                            <p className="text-sm text-gray-500">{result.description}</p>
                                            <p className="text-blue-600 font-semibold">{result.price}</p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : searchQuery.length > 0 ? (
                            <div className="p-8 text-center text-gray-500">
                                <FontAwesomeIcon icon={faSearch} className="text-4xl mb-4 text-gray-300" />
                                <p>Không tìm thấy sản phẩm nào cho "{searchQuery}"</p>
                            </div>
                        ) : null
                    ) : (
                        <div className="p-8 text-center text-gray-500">
                            <FontAwesomeIcon icon={faSearch} className="text-4xl mb-4 text-gray-300" />
                            <p>Nhập từ khóa để tìm kiếm sản phẩm</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SearchModal;