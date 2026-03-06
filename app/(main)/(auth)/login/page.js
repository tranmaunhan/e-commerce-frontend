'use client'
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import userAPI from '../../../_axiosClient/userAPI';
import Cookies from 'js-cookie';

const Login = () => {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const [warningEmail, setWarningEmail] = useState('');
    const [warningPassword, setWarningPassword] = useState('');
    const [error, setError] = useState('');
    const [showSuccess, setShowSuccess] = useState(false);

    const handleonChangeEmail = (e) => {
        setEmail(e.target.value);
        if (warningEmail) setWarningEmail('');
        if (error) setError('');
    };

    const handleChangePassword = (e) => {
        setPassword(e.target.value);
        if (warningPassword) setWarningPassword('');
        if (error) setError('');
    };

    const handlesubmit = async (e) => {
        e.preventDefault();

        let isValid = true;
        setWarningEmail('');
        setWarningPassword('');
        setError('');
        setIsLoading(true);

        // Validation logic
        if (!email) {
            setWarningEmail('Email không được để trống!');
            isValid = false;
        } else if (!emailRegex.test(email)) {
            setWarningEmail('Email không hợp lệ!');
            isValid = false;
        }

        if (!password) {
            setWarningPassword('Mật khẩu không được để trống!');
            isValid = false;
        } else if (password.length < 5) {
            setWarningPassword('Độ dài mật khẩu phải ít nhất 5 ký tự!'); // Đã sửa text logic cho khớp code
            isValid = false;
        }

        if (!isValid) {
            setIsLoading(false);
            return;
        }

        try {
            const credentials = { email, password };
            const response = await userAPI.login(credentials);

            // LƯU Ý: Phải dùng ['jwt-token'] vì có dấu gạch ngang
            const token = response['jwt-token'];
            console.log(token);

            const user = response.user;

            if (token) {
                // 1. Lưu Token vào Cookie để dùng cho Middleware/Auth
                Cookies.set('__access__token', token, {
                    expires: 7, // Hết hạn sau 7 ngày
                    path: '/',
                    sameSite: 'Lax',
                    secure: process.env.NODE_ENV === 'production'
                });

                // 2. Lưu thông tin User vào localStorage để hiển thị UI nhanh
                // (Chỉ lưu phía client-side)
                if (typeof window !== 'undefined') {
                    localStorage.setItem('user_info', JSON.stringify(user));
                }

                // 3. Hiển thị thông báo thành công
                setShowSuccess(true);

                // Phát event cho các component khác (như Navbar) cập nhật
                window.dispatchEvent(new CustomEvent('loginSuccess', {
                    detail: { token, user }
                }));

                // 4. Điều hướng sau 1.5 giây
                setTimeout(() => {
                    router.push('/');
                    router.refresh(); // Làm mới server components nếu cần
                }, 1500);
            } else {
                throw new Error("Không nhận được token từ server");
            }

        } catch (err) {
            setIsLoading(false);
            console.error('Lỗi đăng nhập:', err);

            if (err.response) {
                switch (err.response.status) {
                    case 401:
                        setError('Tài khoản hoặc mật khẩu không chính xác!');
                        break;
                    case 429:
                        setError('Quá nhiều lần thử. Vui lòng thử lại sau vài phút.');
                        break;
                    default:
                        setError('Đã có lỗi xảy ra từ máy chủ.');
                }
            } else {
                setError('Không thể kết nối đến máy chủ. Vui lòng thử lại.');
            }
        }
    };

    return (
        <div className='h-[calc(100dvh-50px)] mt-[60px] flex items-center relative'>
            {/* Success Toast */}
            {showSuccess && (
                <div className="fixed top-4 right-4 z-50 animate-slide-in">
                    <div className="bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        <span>Đăng nhập thành công! Đang chuyển hướng...</span>
                    </div>
                </div>
            )}

            <div className="w-full max-w-sm mx-auto overflow-hidden bg-white rounded-lg shadow-md dark:bg-gray-800 transition-all duration-300 hover:shadow-lg">
                <div className="px-6 py-4">
                    <div className="flex justify-center mx-auto">
                        <Image
                            className="w-auto h-7 sm:h-8"
                            src="https://merakiui.com/images/logo.svg"
                            alt="Logo"
                            width={100}
                            height={32}
                            priority
                        />
                    </div>

                    <h3 className="mt-3 text-xl font-medium text-center text-gray-600 dark:text-gray-200">
                        Chào mừng trở lại
                    </h3>
                    <p className="mt-1 text-center text-gray-500 dark:text-gray-400">
                        Đăng nhập để tiếp tục
                    </p>

                    {/* Error Alert */}
                    {error && (
                        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg animate-shake">
                            <div className="flex items-center">
                                <svg className="w-5 h-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                                <span className="text-red-700 text-sm font-medium">{error}</span>
                            </div>
                        </div>
                    )}

                    <form onSubmit={handlesubmit}>
                        <div className="w-full mt-4">
                            <div className="relative">
                                <input
                                    value={email}
                                    onChange={handleonChangeEmail}
                                    className={`block w-full px-4 py-2 mt-2 text-gray-700 placeholder-gray-500 bg-white border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:placeholder-gray-400 focus:ring-opacity-40 focus:outline-none focus:ring transition-colors duration-200 ${warningEmail
                                        ? 'border-red-400 focus:border-red-400 focus:ring-red-300'
                                        : 'border-gray-300 focus:border-blue-400 dark:focus:border-blue-300 focus:ring-blue-300'
                                        }`}
                                    type="email"
                                    placeholder="Email Address"
                                    disabled={isLoading}
                                    autoComplete="email"
                                />
                                {warningEmail && (
                                    <svg className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                    </svg>
                                )}
                            </div>
                            {warningEmail && (
                                <div className="mt-1 flex items-center animate-slide-down">
                                    <span className='text-red-500 text-xs ml-1'>{warningEmail}</span>
                                </div>
                            )}
                        </div>

                        <div className="w-full mt-4">
                            <div className="relative">
                                <input
                                    value={password}
                                    onChange={handleChangePassword}
                                    className={`block w-full px-4 py-2 mt-2 text-gray-700 placeholder-gray-500 bg-white border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:placeholder-gray-400 focus:ring-opacity-40 focus:outline-none focus:ring transition-colors duration-200 ${warningPassword
                                        ? 'border-red-400 focus:border-red-400 focus:ring-red-300'
                                        : 'border-gray-300 focus:border-blue-400 dark:focus:border-blue-300 focus:ring-blue-300'
                                        }`}
                                    type="password"
                                    placeholder="Password"
                                    disabled={isLoading}
                                    autoComplete="current-password"
                                />
                                {warningPassword && (
                                    <svg className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                    </svg>
                                )}
                            </div>
                            {warningPassword && (
                                <div className="mt-1 flex items-center animate-slide-down">
                                    <span className='text-red-500 text-xs ml-1'>{warningPassword}</span>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-between mt-6">
                            <Link href="/forgot-password" size="sm" className="text-sm text-gray-600 dark:text-gray-200 hover:text-gray-500 hover:underline transition-colors duration-200">
                                Quên mật khẩu?
                            </Link>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="px-6 py-2 text-sm font-medium tracking-wide text-white capitalize transition-all duration-300 transform bg-blue-500 rounded-lg hover:bg-blue-400 focus:outline-none focus:ring focus:ring-blue-300 focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                            >
                                {isLoading ? (
                                    <>
                                        <svg className="animate-spin w-4 h-4 text-white" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <span>Đang đăng nhập...</span>
                                    </>
                                ) : (
                                    <span>Đăng nhập</span>
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="flex items-center justify-center py-4 text-center bg-gray-50 dark:bg-gray-700">
                    <span className="text-sm text-gray-600 dark:text-gray-200">Chưa có tài khoản? </span>
                    <Link href="/register" className="mx-2 text-sm font-bold text-blue-500 dark:text-blue-400 hover:underline transition-colors duration-200">
                        Đăng ký ngay
                    </Link>
                </div>
            </div>

            <style jsx>{`
                @keyframes slide-in {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slide-down {
                    from { transform: translateY(-10px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    10%, 30%, 50%, 70%, 90% { transform: translateX(-2px); }
                    20%, 40%, 60%, 80% { transform: translateX(2px); }
                }
                .animate-slide-in { animation: slide-in 0.3s ease-out; }
                .animate-slide-down { animation: slide-down 0.2s ease-out; }
                .animate-shake { animation: shake 0.5s ease-in-out; }
            `}</style>
        </div>
    );
}

export default Login;