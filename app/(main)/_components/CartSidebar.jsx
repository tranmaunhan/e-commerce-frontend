'use client'
import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes, faPlus, faMinus, faTrash, faShoppingCart } from '@fortawesome/free-solid-svg-icons';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import axios from 'axios';

const API_HOST = process.env.NEXT_PUBLIC_API_URL;

const CartSidebar = ({ isOpen, onClose }) => {
    const [cartItems, setCartItems] = useState([]);
    const [cartId, setCartId] = useState(null);
    const [userId, setUserId] = useState(null);
    const [loading, setLoading] = useState(true);
    const debounceTimers = useRef({});
    const route = useRouter();

    // ===== LẤY USER ID TỪ LOCALSTORAGE =====
    useEffect(() => {
        try {
            const userInfo = localStorage.getItem("user_info");

            if (!userInfo) {
                setUserId(null);
                setLoading(false);
                return;
            }

            const parsed = JSON.parse(userInfo);
            if (parsed?.userId) {
                setUserId(parsed.userId);
            } else {
                setUserId(null);
            }
        } catch (err) {
            console.error("Lỗi parse user_info:", err);
            setUserId(null);
        } finally {
            setLoading(false);
        }
    }, []);

    // ===== FETCH CART (KHÔNG GỬI TOKEN) =====
    useEffect(() => {
        if (!isOpen || !userId) return;

        const fetchData = async () => {
            try {
                setLoading(true);
               

                const response = await axios.get(`${API_HOST}/public/users/${userId}/cart`);
                const cartData = response.data;
                console.log(cartData.products);


                setCartId(cartData.cartId || cartData.id || null);

                const items = (cartData.products || []).map(item => ({
                    product_id: item.productId || item.product_id,
                    slug: item.slug || item.productSlug,
                    name: item.name || item.productName,
                    price: item.price || item.productPrice,
                    quantity: item.quantity,
                    thumbnail: `${API_HOST}/public/products/image/${item.image}`,
                }));

                setCartItems(items);
            } catch (error) {
                console.error('Error fetching cart:', error);
                // Nếu vẫn 401 → có thể do CORS hoặc backend thực tế vẫn yêu cầu auth
                if (error.response?.status === 401) {
                    console.warn("401 Unauthorized - có thể backend yêu cầu token dù Postman không cần");
                }
                setCartItems([]);
            } finally {
                setLoading(false);
            }
        };

        fetchData();

        document.body.style.overflow = isOpen ? 'hidden' : 'unset';

        return () => {
            document.body.style.overflow = 'unset';
            Object.values(debounceTimers.current).forEach(timer => clearTimeout(timer));
        };
    }, [isOpen, userId]);

    // ===== UPDATE QUANTITY (KHÔNG GỬI TOKEN) =====
    const updateQuantityAPI = async (productId, newQuantity) => {
        if (newQuantity < 1 || !cartId) return;
        try {
            await axios.put(
                `${API_HOST}/public/carts/${cartId}/products/${productId}/quantity/${newQuantity}`
                // Không truyền header Authorization
            );
        } catch (error) {
            console.error('Error updating quantity:', error);
        }
    };

    const updateQuantity = (productId, newQuantity) => {
        if (newQuantity < 1) return;

        setCartItems(items =>
            items.map(item =>
                item.product_id === productId
                    ? { ...item, quantity: newQuantity }
                    : item
            )
        );

        if (debounceTimers.current[productId]) {
            clearTimeout(debounceTimers.current[productId]);
        }

        debounceTimers.current[productId] = setTimeout(() => {
            updateQuantityAPI(productId, newQuantity);
            delete debounceTimers.current[productId];
        }, 500);
    };

    // ===== REMOVE ITEM (KHÔNG GỬI TOKEN) =====
    const removeItem = async (productId) => {
        try {


            await axios.delete(`${API_HOST}/public/carts/${userId}/product/${productId}`);
            setCartItems(items => items.filter(item => item.product_id !== productId));
        } catch (error) {
            console.error('Error removing item:', error);
        }
    };

    const getTotalItems = () => {
        return cartItems.reduce((sum, item) => sum + item.quantity, 0);
    };

    const getTotalPrice = () => {
        return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    };

    const formatPrice = (price_buy) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price_buy);
    };

    const OrderPage = () => {
        route.push('/orders');
    };

    if (!isOpen) return null;
    if (loading) return null;

    return (
        <>
            <div className="fixed inset-0 bg-black/50 z-[60]" onClick={onClose} />

            <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-[70]">
                <div className="flex flex-col h-full">
                    <div className="bg-[#1192ed] text-white p-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <FontAwesomeIcon icon={faShoppingCart} className="text-xl" />
                                <h2 className="text-2xl font-bold">Giỏ Hàng</h2>
                            </div>
                            <button onClick={onClose}>
                                <FontAwesomeIcon icon={faTimes} className="text-xl" />
                            </button>
                        </div>
                        <p className="text-blue-100 mt-2">
                            {userId ? `${getTotalItems()} sản phẩm` : 'Chưa đăng nhập'}
                        </p>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6">
                        {!userId ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-500">
                                <FontAwesomeIcon icon={faShoppingCart} className="text-6xl mb-4 text-gray-300" />
                                <p className="text-lg font-semibold mb-2">Vui lòng đăng nhập</p>
                                <p className="text-sm text-gray-400">Đăng nhập để xem giỏ hàng của bạn</p>
                            </div>
                        ) : cartItems.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-400">
                                <FontAwesomeIcon icon={faShoppingCart} className="text-6xl mb-4" />
                                <p className="text-lg">Giỏ hàng trống</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {cartItems.map((item, index) => (
                                    <div key={index} className="flex gap-4 bg-gray-50 p-4 rounded-lg">
                                        <div className="w-20 h-20 bg-white rounded-lg overflow-hidden">
                                            <Image
                                                src={item.thumbnail}
                                                alt={item.name}
                                                width={80}
                                                height={80}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>

                                        <div className="flex-1">
                                            <h3 className="font-semibold truncate">{item.name}</h3>
                                            <p className="text-[#1192ed] font-bold mb-2">
                                                {formatPrice(item.price)}
                                            </p>

                                            <div className="flex items-center gap-2">
                                                <button onClick={() => updateQuantity(item.product_id, item.quantity - 1)}>
                                                    <FontAwesomeIcon icon={faMinus} />
                                                </button>
                                                <span>{item.quantity}</span>
                                                <button onClick={() => updateQuantity(item.product_id, item.quantity + 1)}>
                                                    <FontAwesomeIcon icon={faPlus} />
                                                </button>
                                            </div>
                                        </div>

                                        <button onClick={() => removeItem(item.product_id)}>
                                            <FontAwesomeIcon icon={faTrash} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {userId && cartItems.length > 0 && (
                        <div className="border-t p-6">
                            <div className="flex justify-between font-bold">
                                <span>Tổng:</span>
                                <span>{formatPrice(getTotalPrice())}</span>
                            </div>

                            <button
                                onClick={OrderPage}
                                className="w-full bg-[#1192ed] text-white py-3 rounded-lg mt-4"
                            >
                                Thanh Toán
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default CartSidebar;