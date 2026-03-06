"use client";
import { useRef, useEffect, useState } from 'react';
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleLeft, faAngleRight, faBars, faTimes } from '@fortawesome/free-solid-svg-icons';

const Banner = ({ banners = [], categories = [], posters = [], isLoading = false }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isCategoryOpen, setIsCategoryOpen] = useState(false);
    const slideInterval = useRef(null);

    // Xử lý tự động chạy slide
    useEffect(() => {
        if (banners.length > 1) {
            slideInterval.current = setInterval(() => {
                setCurrentIndex(prevIndex => (prevIndex + 1) % banners.length);
            }, 4000);
        }
        return () => {
            if (slideInterval.current) clearInterval(slideInterval.current);
        };
    }, [banners]);

    const goToSlide = (index) => {
        const newIndex = (index + banners.length) % banners.length;
        setCurrentIndex(newIndex);

        if (slideInterval.current) {
            clearInterval(slideInterval.current);
            slideInterval.current = setInterval(() => {
                setCurrentIndex(prev => (prev + 1) % banners.length);
            }, 4000);
        }
    };

    const btnLeft = () => goToSlide(currentIndex - 1);
    const btnRight = () => goToSlide(currentIndex + 1);
    const toggleCategoryMenu = () => setIsCategoryOpen(!isCategoryOpen);

    if (isLoading) {
        return (
            <section className="flex w-full gap-1.5 my-1 mx-2 min-h-[470px] animate-pulse">
                <div className="basis-2/12 bg-gray-300 rounded-[10px] h-[470px]"></div>
                <div className="basis-8/12 bg-gray-300 rounded-[15px] h-[470px]"></div>
                <div className="basis-4/12 flex flex-col gap-1">
                    <div className="bg-gray-300 rounded-[15px] h-[155px]"></div>
                    <div className="bg-gray-300 rounded-[15px] h-[155px]"></div>
                    <div className="bg-gray-300 rounded-[15px] h-[155px]"></div>
                </div>
            </section>
        );
    }

    return (
        <>
            {/* Mobile Categories Toggle */}
            <div className="block lg:hidden mx-2 mb-2">
                <button
                    onClick={toggleCategoryMenu}
                    className="w-full bg-[#1192ed] text-white p-3 rounded-[10px] flex items-center justify-between shadow-md transition-all duration-300"
                >
                    <span className="font-semibold">Danh Mục Sản Phẩm</span>
                    <FontAwesomeIcon icon={isCategoryOpen ? faTimes : faBars} className="text-lg" />
                </button>

                <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isCategoryOpen ? 'max-h-96 mt-2' : 'max-h-0'}`}>
                    <div className="bg-white border border-gray-200 rounded-[10px] shadow-lg">
                        {categories.map((category, index) => (
                            <Link
                                key={index}
                                href={`/categories/${category.slug}`}
                                className="block px-4 py-3 hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition-colors duration-200"
                                onClick={() => setIsCategoryOpen(false)}
                            >
                                <span className="text-gray-700 font-medium">{category.name}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Layout - Desktop */}
            <section className="flex w-[calc(100%-10px)] gap-1.5 my-1 mx-2 min-h-[470px] mt-2">
                {/* Categories */}
                <div className="hidden lg:block basis-2/12 rounded-[10px]">
                    <div className="bg-[#1192ed] w-full rounded-t-[10px] p-2 shadow-sm">
                        <h1 className="font-semibold text-[18px] text-center text-white">Danh Mục Sản Phẩm</h1>
                    </div>
                    <div className="border border-gray-200 bg-white rounded-b-[10px] shadow-sm h-[calc(470px-50px)] overflow-y-auto">
                        {categories.map((category, index) => (
                            <Link
                                key={index}
                                href={`/categories/${category.slug}`}
                                className="block py-2 px-5 border-b border-gray-100 hover:bg-blue-50 transition-all duration-200 group hover:pl-6"
                            >
                                <span className="text-gray-700 group-hover:text-blue-600 font-medium text-sm">
                                    {category.name}
                                </span>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Slideshow */}
                <div className="basis-full lg:basis-8/12 relative overflow-hidden rounded-[15px] shadow-lg group">
                    {banners.length > 0 && (
                        <>
                            {banners.length > 1 && (
                                <>
                                    <button onClick={btnLeft} className="absolute left-2 top-[50%] -translate-y-1/2 z-20 bg-black/20 hover:bg-black/40 text-white rounded-full p-2 transition-all opacity-0 group-hover:opacity-100">
                                        <FontAwesomeIcon icon={faAngleLeft} className="text-[28px]" />
                                    </button>
                                    <button onClick={btnRight} className="absolute right-2 top-[50%] -translate-y-1/2 z-20 bg-black/20 hover:bg-black/40 text-white rounded-full p-2 transition-all opacity-0 group-hover:opacity-100">
                                        <FontAwesomeIcon icon={faAngleRight} className="text-[28px]" />
                                    </button>
                                </>
                            )}
                            <div
                                className="flex transition-transform duration-700 ease-in-out h-[470px]"
                                style={{ transform: `translateX(-${currentIndex * 100}%)` }}
                            >
                                {banners.map((banner, idx) => (
                                    <div key={banner.id || idx} className="w-full flex-shrink-0 h-full">
                                        <Image
                                            src={banner.image}
                                            alt={banner.name || `Banner ${idx + 1}`}
                                            width={1000}
                                            height={470}
                                            className="w-full h-full object-cover rounded-[15px]"
                                            priority={idx === 0}
                                        />
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* Side Posters - Desktop */}
                <div className="hidden lg:flex lg:basis-2/12 flex-col gap-1">
                    {posters.slice(0, 3).map((poster, index) => (
                        <div key={index} className="h-[155px] relative overflow-hidden rounded-[15px] shadow-md hover:shadow-lg transition-all hover:scale-[1.02] group cursor-pointer">
                            <Image
                                src={poster.image}
                                className="rounded-[15px] h-full w-full object-cover group-hover:scale-110 transition-transform duration-300"
                                width={300}
                                height={155}
                                alt={`Poster ${index + 1}`}
                            />
                        </div>
                    ))}
                </div>
            </section>

            {/* Mobile Posters */}
            <div className="block lg:hidden mx-2 mt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {posters.slice(0, 2).map((poster, index) => (
                        <div key={index} className="h-[140px] overflow-hidden rounded-[15px] shadow-md transition-all group cursor-pointer">
                            <Image
                                src={poster.image}
                                className="rounded-[15px] h-full w-full object-cover"
                                width={300}
                                height={140}
                                alt={`Poster ${index + 1}`}
                            />
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
};

export default Banner;