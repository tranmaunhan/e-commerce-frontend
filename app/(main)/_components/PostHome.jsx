'use client'
import Link from "next/link"
import Image from "next/image"
import { useEffect, useState } from "react"
import postAPI from "../../_axiosClient/postAPI"

// Hàm chuyển đổi thời gian (ví dụ: từ ISO sang "X ngày trước")
const formatPublishDate = (isoDate) => {
    if (!isoDate) return 'Vài giây trước';
    // Logic đơn giản: Giả sử bài viết mới nhất là mới nhất
    const now = new Date();
    const published = new Date(isoDate);
    const diffInDays = Math.floor((now - published) / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return 'Hôm nay';
    if (diffInDays === 1) return 'Hôm qua';
    return `${diffInDays} ngày trước`;
};


const PostHome = () => {
    // Khởi tạo posts với giá trị null để dễ dàng kiểm tra loading
    const [posts, SetPosts] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const result = await postAPI.fech_post();
                // Lấy 5 bài viết đầu tiên để hiển thị trong sidebar (nếu cần)
                SetPosts(result.slice(0, 5));
            } catch (error) {
                console.error("Lỗi khi fetch data:", error);
                SetPosts([]); // Đặt thành mảng rỗng nếu có lỗi
            }
        }
        fetchData();
    }, [])

    // 1. Xử lý trạng thái Loading
    if (posts === null) {
        // Có thể thay bằng Skeleton Loading UI tốt hơn
        return (
            <div className="basis-1/4 animate-pulse">
                <div className="bg-[#1192ed] rounded-t-xl px-4 py-3 shadow-lg h-10"></div>
                <div className="bg-white rounded-b-xl shadow-lg border border-gray-100 p-4 space-y-4">
                    {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className="flex gap-3">
                            <div className="w-20 h-20 bg-gray-200 rounded-xl"></div>
                            <div className="flex-1 space-y-2">
                                <div className="h-4 bg-gray-200 w-1/4 rounded"></div>
                                <div className="h-4 bg-gray-300 rounded w-full"></div>
                                <div className="h-4 bg-gray-300 rounded w-2/3"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // 2. Xử lý trạng thái Không có bài viết
    if (posts.length === 0) {
        return (
            <div className="basis-1/4">
                <div className="bg-[#1192ed] rounded-t-xl px-4 py-3 shadow-lg">
                    <h1 className="text-white text-lg font-medium">Bài viết nổi bật</h1>
                </div>
                <div className="bg-white rounded-b-xl shadow-lg border border-gray-100 p-4 text-center text-gray-500">
                    Không có bài viết nào để hiển thị.
                </div>
            </div>
        );
    }


    // 3. Render giao diện chính
    return (
        <div className="basis-1/4">
            {/* Header */}
            <div className="bg-[#1192ed] rounded-t-xl px-4 py-3 shadow-lg">
                <h1 className="text-white text-lg font-medium flex items-center gap-2">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
                    </svg>
                    Bài viết nổi bật
                </h1>
            </div>

            {/* Content container */}
            <div className="bg-white rounded-b-xl shadow-lg border border-gray-100">
                <ul className="divide-y divide-gray-100">
                    {/* Sử dụng map để render dữ liệu đã fetch */}
                    {posts.map((post, index) => (
                        // Dùng 'slug' để tạo đường link
                        <li key={post.slug || index} className="group hover:bg-gradient-to-r hover:from-blue-50 hover:to-transparent transition-all duration-300">
                            <Link href={`/post/${post.slug}`} className="flex gap-3 p-4">

                                {/* Image container */}
                                <div className="relative flex-shrink-0 overflow-hidden rounded-xl">
                                    <Image
                                        className="w-20 h-20 object-cover group-hover:scale-110 transition-transform duration-300"
                                        // Sử dụng 'image' từ API
                                        src={post.image} // Giả sử ảnh nằm trong thư mục public/images
                                        width={80}
                                        height={80}
                                        alt={post.title}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                                    {/* Badge cho bài viết mới (bài đầu tiên trong danh sách) */}
                                    {index === 0 && (
                                        <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full font-medium">
                                            Mới
                                        </div>
                                    )}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    {/* Topic Name (thay thế Category) */}
                                    <span className="inline-block bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded-full font-medium mb-1">
                                        {post.topic_name}
                                    </span>

                                    {/* Title */}
                                    <h4 className="font-bold text-gray-900 group-hover:text-[#1192ed] transition-colors duration-200 line-clamp-2 leading-tight mb-1">
                                        {post.title}
                                    </h4>

                                    {/* Description (thay thế Excerpt) */}
                                    <p className="text-gray-600 text-sm line-clamp-2 leading-relaxed mb-2">
                                        {post.description}
                                    </p>

                                    {/* Meta info */}
                                    <div className="flex items-center text-xs text-gray-500">
                                        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                                        </svg>
                                        {formatPublishDate(post.created_at)}
                                    </div>
                                </div>

                                {/* Arrow indicator */}
                                <div className="flex-shrink-0 flex items-center">
                                    <svg className="w-5 h-5 text-gray-400 group-hover:text-[#1192ed] group-hover:translate-x-1 transition-all duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>

                {/* Footer với "Xem thêm" */}
                <div className="border-t border-gray-100 p-4">
                    <Link
                        href="/posts"
                        className="flex items-center justify-center gap-2 text-[#1192ed] hover:text-[#0d7ac4] font-medium transition-colors duration-200 group"
                    >
                        <span>Xem tất cả bài viết</span>
                        <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default PostHome