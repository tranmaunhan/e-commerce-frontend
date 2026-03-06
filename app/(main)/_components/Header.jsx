'use client'
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import Cookies from "js-cookie";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faMagnifyingGlass, faUser, faCartShopping, faBars, faTimes,
    faHome, faBoxOpen, faPhone, faInfoCircle, faSignOutAlt,
    faUserCircle, faChevronDown
} from "@fortawesome/free-solid-svg-icons";
import SearchModal from './SearchModal';
import CartSidebar from './CartSidebar';

const Header = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [userInfo, setUserInfo] = useState(null);
    const [avatarError, setAvatarError] = useState(false);

    const userMenuRef = useRef(null);

    // 1. Hàm load dữ liệu an toàn
    const loadUserData = () => {
        const token = Cookies.get('__access__token');
        const storedUser = localStorage.getItem('user_info');

        if (token && storedUser) {
            try {
                const userObj = JSON.parse(storedUser);
                // Lưu cả object vào state để dùng được avatar, email...
                setUserInfo(userObj);
            } catch (e) {
                console.error("Lỗi parse dữ liệu:", e);
                setUserInfo(null);
            }
        } else {
            setUserInfo(null);
        }
    };

    useEffect(() => {
        loadUserData();

        const handleLoginSuccess = () => loadUserData();
        window.addEventListener('loginSuccess', handleLoginSuccess);
        window.addEventListener('storage', (e) => {
            if (e.key === 'user_info' || e.key === '__access__token') loadUserData();
        });

        const handleClickOutside = (event) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
                setIsUserMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            window.removeEventListener('loginSuccess', handleLoginSuccess);
            window.removeEventListener('storage', loadUserData);
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleLogout = () => {
        Cookies.remove('__access__token', { path: '/' });
        localStorage.removeItem('user_info');
        setUserInfo(null);
        setIsUserMenuOpen(false);
        setIsMenuOpen(false);
    };

    // --- Helper UI ---
    // Hiển thị tên đầy đủ ghép từ firstName và lastName
    const getFullName = () => {
        if (!userInfo) return "";
        return `${userInfo.firstName || ""} ${userInfo.lastName || ""}`.trim() || "Người dùng";
    };

    const getUserInitials = () => {
        const name = userInfo?.firstName || "U";
        return name.charAt(0).toUpperCase();
    };

    const UserAvatar = ({ size = 'w-10 h-10' }) => {
        if (userInfo?.avatar && !avatarError) {
            return (
                <div className={`${size} rounded-full overflow-hidden ring-2 ring-white/20`}>
                    <Image src={userInfo.avatar} alt="avatar" width={40} height={40}
                        className="w-full h-full object-cover"
                        onError={() => setAvatarError(true)}
                    />
                </div>
            );
        }
        return (
            <div className={`${size} bg-orange-500 rounded-full flex items-center justify-center ring-2 ring-white/20`}>
                <span className="text-white font-bold text-xs">{getUserInitials()}</span>
            </div>
        );
    };

    const navigationItems = [
        { href: "/", label: "Trang chủ", icon: faHome },
        { href: "/products", label: "Sản phẩm", icon: faBoxOpen },
        { href: "/contact", label: "Liên hệ", icon: faPhone },
        { href: "/about", label: "Giới thiệu", icon: faInfoCircle },
    ];

    return (
        <>
            <header className="bg-[#1192ed] shadow-lg fixed top-0 left-0 right-0 z-50">
                <div className="container mx-auto px-4">
                    <div className="flex items-center justify-between py-3">
                        {/* Logo */}
                        <Link href="/" className="text-white font-bold text-xl lg:text-2xl">MẬU NHÂN</Link>

                        {/* Desktop Nav */}
                        <nav className="hidden lg:flex items-center space-x-8">
                            {navigationItems.map((item) => (
                                <Link key={item.href} href={item.href} className="text-white hover:text-blue-100 font-medium flex items-center space-x-2 transition-all">
                                    <FontAwesomeIcon icon={item.icon} className="text-[12px]" />
                                    <span>{item.label}</span>
                                </Link>
                            ))}
                        </nav>

                        {/* Desktop Actions */}
                        <div className="hidden lg:flex items-center space-x-4">
                            <div onClick={() => setIsSearchModalOpen(true)} className="bg-white/95 rounded-full px-4 py-2 cursor-pointer w-48 text-gray-400 text-sm">
                                <FontAwesomeIcon icon={faMagnifyingGlass} className="mr-2" /> Tìm kiếm...
                            </div>

                            {/* USER AREA */}
                            <div className="relative" ref={userMenuRef}>
                                {userInfo ? (
                                    <button onClick={() => setIsUserMenuOpen(!isUserMenuOpen)} className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 rounded-full pl-1 pr-3 py-1 transition-all">
                                        <UserAvatar />
                                        <span className="text-white font-semibold text-sm max-w-[120px] truncate">
                                            {getFullName()}
                                        </span>
                                        <FontAwesomeIcon icon={faChevronDown} className={`text-[10px] text-white/70 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                                    </button>
                                ) : (
                                    <Link href="/login" className="bg-white/10 hover:bg-white/20 rounded-full p-2.5 text-white"><FontAwesomeIcon icon={faUser} /></Link>
                                )}

                                {userInfo && isUserMenuOpen && (
                                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border py-2 z-50">
                                        <div className="px-4 py-2 border-b text-xs text-gray-400 font-bold uppercase">Tài khoản</div>
                                        <Link href="/profile" className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50"><FontAwesomeIcon icon={faUserCircle} className="mr-3 text-blue-500" /> Hồ sơ</Link>
                                        <Link href="/orderlist" className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-50"><FontAwesomeIcon icon={faBoxOpen} className="mr-3 text-green-500" /> Đơn hàng</Link>
                                        <button onClick={handleLogout} className="w-full text-left flex items-center px-4 py-2 text-red-600 hover:bg-red-50 border-t mt-1"><FontAwesomeIcon icon={faSignOutAlt} className="mr-3" /> Đăng xuất</button>
                                    </div>
                                )}
                            </div>

                            <button onClick={() => setIsCartOpen(true)} className="relative bg-white/10 hover:bg-white/20 rounded-full p-2.5 text-white">
                                <FontAwesomeIcon icon={faCartShopping} />
                                <span className="absolute -top-1 -right-1 bg-red-500 text-[10px] rounded-full w-5 h-5 flex items-center justify-center font-bold">3</span>
                            </button>
                        </div>

                        {/* Mobile Toggle */}
                        <div className="flex lg:hidden items-center space-x-3">
                            <button onClick={() => setIsCartOpen(true)} className="text-white relative"><FontAwesomeIcon icon={faCartShopping} /></button>
                            <button onClick={() => setIsMenuOpen(true)} className="text-white text-xl"><FontAwesomeIcon icon={faBars} /></button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Mobile Sidebar */}
            {isMenuOpen && (
                <div className="lg:hidden fixed inset-0 z-[100] bg-black/60" onClick={() => setIsMenuOpen(false)}>
                    <div className="fixed top-0 right-0 h-full w-64 bg-white p-6" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-6">
                            <span className="font-bold text-[#1192ed]">MENU</span>
                            <button onClick={() => setIsMenuOpen(false)}><FontAwesomeIcon icon={faTimes} /></button>
                        </div>

                        {userInfo ? (
                            <div className="bg-blue-50 rounded-xl p-4 mb-6">
                                <div className="flex items-center space-x-3 mb-2">
                                    <UserAvatar size="w-10 h-10" />
                                    <span className="font-bold text-gray-800 truncate">{getFullName()}</span>
                                </div>
                                <Link href="/profile" onClick={() => setIsMenuOpen(false)} className="text-xs text-blue-600 font-bold uppercase">Trang cá nhân</Link>
                            </div>
                        ) : (
                            <Link href="/login" onClick={() => setIsMenuOpen(false)} className="block bg-[#1192ed] text-white text-center py-3 rounded-lg font-bold mb-6">Đăng nhập</Link>
                        )}
                        {/* ... Các mục nav mobile giữ nguyên ... */}
                    </div>
                </div>
            )}

            <SearchModal isOpen={isSearchModalOpen} onClose={() => setIsSearchModalOpen(false)} />
            <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
            <div className="h-16"></div>
        </>
    );
};

export default Header;