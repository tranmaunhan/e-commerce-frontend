'use client';
import React, { useState, useCallback, useMemo } from 'react';
import userAPI from '../../../_axiosClient/userAPI';

// Hàm validation email (giữ nguyên)
const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
};

const Register = () => {
    // 1. Dùng MỘT state duy nhất cho dữ liệu form
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        phone: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    // 2. Dùng MỘT state duy nhất cho trạng thái UI/Lỗi
    const [uiState, setUiState] = useState({
        errors: {},
        isSubmitting: false,
        showPassword: false,
        showConfigPass: false,
    });

    // 3. Dùng MỘT state duy nhất cho thông báo (ĐÃ BỎ userInfo)
    const [notification, setNotification] = useState({
        show: false,
        type: '', // 'success', 'error', 'warning'
        title: '',
        message: '',
        // ĐÃ BỎ userInfo: null
    });

    // Hàm cập nhật form data (giữ nguyên)
    const handleChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Xóa lỗi ngay khi người dùng bắt đầu gõ lại
        setUiState(prev => ({
            ...prev,
            errors: { ...prev.errors, [name]: undefined }
        }));
    }, []);

    // Hàm validate form (giữ nguyên)
    const validateForm = useCallback(() => {
        let newErrors = {};
        let isValid = true;

        if (!formData.name.trim()) { newErrors.name = 'Họ Tên không được để trống.'; isValid = false; }
        if (!formData.address.trim()) { newErrors.address = 'Địa chỉ không được để trống.'; isValid = false; }
        if (!formData.phone.trim()) { newErrors.phone = 'Số điện thoại không được để trống.'; isValid = false; }
        if (!formData.email.trim()) {
            newErrors.email = 'Email không được để trống.'; isValid = false;
        } else if (!validateEmail(formData.email)) {
            newErrors.email = 'Email không hợp lệ.'; isValid = false;
        }
        if (!formData.password) {
            newErrors.password = 'Mật khẩu không được để trống.'; isValid = false;
        } else if (formData.password.length < 6) {
            newErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự.'; isValid = false;
        }
        if (!formData.password_confirmation) {
            newErrors.password_confirmation = 'Vui lòng nhập lại mật khẩu.'; isValid = false;
        } else if (formData.password !== formData.password_confirmation) {
            newErrors.password_confirmation = 'Mật khẩu nhập lại không khớp.'; isValid = false;
        }

        setUiState(prev => ({ ...prev, errors: newErrors }));
        return isValid;
    }, [formData]);

    // Hàm hiển thị thông báo (ĐÃ BỎ THAM SỐ userInfo)
    const showNotification = useCallback((type, title, message) => {
        setNotification({ show: true, type, title, message });

        const autoHideTime = type === 'success' ? 6000 : 5000;
        setTimeout(() => {
            setNotification(prev => ({ ...prev, show: false }));
        }, autoHideTime);
    }, []);

    const hideNotification = useCallback(() => {
        setNotification(prev => ({ ...prev, show: false }));
    }, []);

    // Hàm reset form (giữ nguyên)
    const resetForm = useCallback(() => {
        setFormData({
            name: '',
            address: '',
            phone: '',
            email: '',
            password: '',
            password_confirmation: '',
        });
        setUiState(prev => ({
            ...prev,
            errors: {},
            showPassword: false,
            showConfigPass: false,
        }));
    }, []);

    // Xử lý submit
    const handlesubmit = async (e) => {
        e.preventDefault();
        hideNotification();

        if (!validateForm()) {
            showNotification(
                'warning',
                'Thông tin không hợp lệ',
                'Vui lòng kiểm tra lại các trường thông tin đã nhập.'
            );
            return;
        }

        setUiState(prev => ({ ...prev, isSubmitting: true }));

        try {
            const result = await userAPI.register(formData);
            console.log("Registration result:", result);

            if (result.status === 201) {
                // Đăng ký thành công - CHỈ LẤY message
                const { message } = result.data;

                showNotification(
                    'success',
                    'Đăng ký thành công!',
                    message || 'Tài khoản của bạn đã được tạo thành công'
                    // ĐÃ BỎ user khỏi tham số showNotification
                );

                // Log thông tin user đã tạo (Chỉ log, không hiển thị trên UI)
                console.log(`User created successfully:`, result.data.user);

                resetForm();

                setTimeout(() => {
                    console.log('Redirecting to login page...');
                }, 3000);
            } else {
                showNotification(
                    'error',
                    'Có lỗi xảy ra',
                    result.data?.message || 'Đã có lỗi không xác định xảy ra. Vui lòng thử lại.'
                );
            }

        } catch (error) {
            console.error("Registration failed:", error);

            let errorTitle = 'Đăng ký thất bại';
            let errorMessage = 'Đã có lỗi xảy ra. Vui lòng thử lại sau.';

            if (error.response) {
                const { status, data } = error.response;

                switch (status) {
                    case 400:
                    case 409:
                    case 422:
                        errorTitle = status === 409 ? 'Email đã tồn tại' : 'Thông tin không hợp lệ';
                        errorMessage = data?.message || (status === 409 ? 'Email này đã được sử dụng. Vui lòng sử dụng email khác.' : 'Thông tin đăng ký không hợp lệ. Vui lòng kiểm tra lại.');
                        if (data?.errors) {
                            setUiState(prev => ({ ...prev, errors: data.errors }));
                        }
                        break;
                    case 500:
                        errorTitle = 'Lỗi server';
                        errorMessage = data?.message || 'Máy chủ đang gặp sự cố. Vui lòng thử lại sau ít phút.';
                        break;
                    default:
                        errorMessage = data?.message || errorMessage;
                }
            } else if (error.request) {
                errorTitle = 'Lỗi kết nối';
                errorMessage = 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng và thử lại.';
            }

            showNotification('error', errorTitle, errorMessage);
        } finally {
            setUiState(prev => ({ ...prev, isSubmitting: false }));
        }
    };

    // Hàm render lỗi (giữ nguyên)
    const renderError = useCallback((field) => {
        return uiState.errors[field] ? (
            <p className="mt-1 text-xs text-red-500">{uiState.errors[field]}</p>
        ) : null;
    }, [uiState.errors]);

    // Component Thông báo (ĐÃ LOẠI BỎ PHẦN HIỂN THỊ userInfo)
    const NotificationComponent = useMemo(() => {
        if (!notification.show) return null;

        const getNotificationStyles = () => {
            switch (notification.type) {
                case 'success':
                    return 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400';
                case 'error':
                    return 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400';
                case 'warning':
                    return 'bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-400';
                default:
                    return 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-400';
            }
        };

        const getIcon = () => {
            // ... (giữ nguyên logic icon)
            switch (notification.type) {
                case 'success':
                    return (<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>);
                case 'error':
                    return (<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>);
                case 'warning':
                    return (<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>);
                default:
                    return (<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>);
            }
        };

        return (
            <div className={`fixed top-4 right-4 z-50 max-w-md w-full transition-all duration-300 transform ${notification.show ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}>
                <div className={`border rounded-lg p-4 shadow-lg ${getNotificationStyles()}`}>
                    <div className="flex items-start">
                        <div className="flex-shrink-0">{getIcon()}</div>
                        <div className="ml-3 w-0 flex-1">
                            <p className="text-sm font-semibold">{notification.title}</p>
                            <p className="mt-1 text-sm opacity-90">{notification.message}</p>

                            {/* ĐÃ XÓA PHẦN HIỂN THỊ userInfo Ở ĐÂY */}

                        </div>
                        <div className="ml-4 flex-shrink-0 flex">
                            <button
                                type="button"
                                onClick={hideNotification}
                                className="inline-flex rounded-md p-1.5 hover:bg-black hover:bg-opacity-10 focus:outline-none focus:bg-black focus:bg-opacity-10 transition-colors"
                            >
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }, [notification, hideNotification]);


    // Tối ưu hóa: Tạo một hàm render Input chung (giữ nguyên)
    const renderSimpleInput = (field, label, type = 'text', placeholder) => {
        const isError = uiState.errors[field];
        const inputClassName = `block w-full px-5 py-3 mt-2 text-gray-700 placeholder-gray-400 bg-white border rounded-lg dark:placeholder-gray-600 dark:bg-gray-900 dark:text-gray-300 dark:border-gray-700 focus:outline-none focus:ring focus:ring-opacity-40 ${isError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-200 focus:border-blue-400 dark:focus:border-blue-400 focus:ring-blue-400'}`;

        return (
            <div>
                <label htmlFor={field} className="block mb-2 text-sm text-gray-600 dark:text-gray-200">{label}</label>
                <input
                    id={field}
                    name={field}
                    onChange={handleChange}
                    type={type}
                    placeholder={placeholder}
                    className={inputClassName}
                    value={formData[field]}
                    disabled={uiState.isSubmitting}
                />
                {renderError(field)}
            </div>
        );
    };

    return (
        <section className="bg-white dark:bg-gray-900">
            {/* ========== HIỂN THỊ THÔNG BÁO ========== */}
            {NotificationComponent}

            <div className="flex justify-center min-h-screen">
                <div className="hidden bg-cover lg:block lg:w-2/5" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1494621930069-4fd4b2e24a11?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=715&q=80')" }}>
                </div>

                <div className="flex items-center w-full max-w-3xl p-8 mx-auto lg:px-12 lg:w-3/5">
                    <div className="w-full">
                        <h1 className="text-2xl font-semibold tracking-wider text-gray-800 capitalize dark:text-white">
                            Đăng kí miễn phí.
                        </h1>

                        <p className="mt-4 text-gray-500 dark:text-gray-400">
                            Let's get you all set up so you can verify your personal account and begin setting up your profile.
                        </p>

                        <form className="grid grid-cols-1 gap-6 mt-8 md:grid-cols-2" onSubmit={handlesubmit}>
                            {/* Dùng hàm render ngắn gọn cho các trường đơn giản */}
                            {renderSimpleInput('name', 'Họ Tên', 'text', 'Nguyen Van A...')}
                            {renderSimpleInput('address', 'Địa chỉ', 'text', '123 Nguyen Van Thuong...')}
                            {renderSimpleInput('phone', 'Số điện thoại', 'text', 'XXX-XX-XXXX-XXX')}
                            {renderSimpleInput('email', 'Email', 'email', 'johnsnow@example.com')}

                            {/* Password Field */}
                            <div className="relative">
                                <label className="block mb-2 text-sm text-gray-600 dark:text-gray-200">Password</label>
                                <input
                                    name="password"
                                    onChange={handleChange}
                                    type={uiState.showPassword ? 'text' : 'password'}
                                    placeholder="Enter your password"
                                    className={`block w-full pr-12 px-5 py-3 mt-2 text-gray-700 placeholder-gray-400 bg-white border rounded-lg dark:placeholder-gray-600 dark:bg-gray-900 dark:text-gray-300 dark:border-gray-700 focus:outline-none focus:ring focus:ring-opacity-40 ${uiState.errors.password ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-200 focus:border-blue-400 dark:focus:border-blue-400 focus:ring-blue-400'}`}
                                    value={formData.password}
                                    disabled={uiState.isSubmitting}
                                />
                                <button
                                    type="button"
                                    onClick={() => setUiState(prev => ({ ...prev, showPassword: !prev.showPassword }))}
                                    className="absolute inset-y-0 right-0 flex items-center pt-8 pr-3 text-gray-500 dark:text-gray-400 focus:outline-none"
                                    aria-label={uiState.showPassword ? 'Hide password' : 'Show password'}
                                    disabled={uiState.isSubmitting}
                                >
                                    {uiState.showPassword ? (
                                        // Icon show
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.433 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>
                                    ) : (
                                        // Icon hide
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12c.355 1.18 1.16 2.183 2.124 2.853M10.373 5.488a10.48 10.48 0 0 0-4.04 3.197M18.022 8.223A10.477 10.477 0 0 1 21.066 12c-.355 1.18-1.16 2.183-2.124 2.853m-1.745-7.792a10.47 10.47 0 0 1 2.373 3.84M7 12a5 5 0 0 1 10 0Z" /></svg>
                                    )}
                                </button>
                                {renderError('password')}
                            </div>

                            {/* Password Confirmation Field */}
                            <div className="relative">
                                <label className="block mb-2 text-sm text-gray-600 dark:text-gray-200">Nhập lại password</label>
                                <input
                                    name="password_confirmation"
                                    onChange={handleChange}
                                    type={uiState.showConfigPass ? 'text' : 'password'}
                                    placeholder="Enter your password"
                                    className={`block w-full pr-12 px-5 py-3 mt-2 text-gray-700 placeholder-gray-400 bg-white border rounded-lg dark:placeholder-gray-600 dark:bg-gray-900 dark:text-gray-300 dark:border-gray-700 focus:outline-none focus:ring focus:ring-opacity-40 ${uiState.errors.password_confirmation ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-200 focus:border-blue-400 dark:focus:border-blue-400 focus:ring-blue-400'}`}
                                    value={formData.password_confirmation}
                                    disabled={uiState.isSubmitting}
                                />
                                <button
                                    type="button"
                                    onClick={() => setUiState(prev => ({ ...prev, showConfigPass: !prev.showConfigPass }))}
                                    className="absolute inset-y-0 right-0 flex items-center pt-8 pr-3 text-gray-500 dark:text-gray-400 focus:outline-none"
                                    aria-label={uiState.showConfigPass ? 'Hide confirmed password' : 'Show confirmed password'}
                                    disabled={uiState.isSubmitting}
                                >
                                    {uiState.showConfigPass ? (
                                        // Icon show
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.433 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>
                                    ) : (
                                        // Icon hide
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12c.355 1.18 1.16 2.183 2.124 2.853M10.373 5.488a10.48 10.48 0 0 0-4.04 3.197M18.022 8.223A10.477 10.477 0 0 1 21.066 12c-.355 1.18-1.16 2.183-2.124 2.853m-1.745-7.792a10.47 10.47 0 0 1 2.373 3.84M7 12a5 5 0 0 1 10 0Z" /></svg>
                                    )}
                                </button>
                                {renderError('password_confirmation')}
                            </div>

                            <button
                                type="submit"
                                disabled={uiState.isSubmitting}
                                className={`flex items-center justify-center w-full px-6 py-3 text-sm tracking-wide text-white capitalize transition-colors duration-300 transform rounded-lg focus:outline-none focus:ring focus:ring-opacity-50 ${uiState.isSubmitting
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-blue-500 hover:bg-blue-400 focus:ring-blue-300'
                                    }`}
                            >
                                {uiState.isSubmitting ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Đang xử lý...
                                    </>
                                ) : (
                                    <>
                                        <span>Đăng kí</span>
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 rtl:-scale-x-100 ml-2" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd"
                                                d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                                                clipRule="evenodd" />
                                        </svg>
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Register;