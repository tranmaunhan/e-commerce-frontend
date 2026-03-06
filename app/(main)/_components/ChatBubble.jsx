'use client';

import { useEffect, useState } from "react";
import axios from "axios";
import { MessageCircle, X, Send } from "lucide-react";

const CHAT_API = "http://localhost:3001/chat";
const API_HOST = "http://localhost:8080/api"; 

export default function ChatBubble() {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [userId, setUserId] = useState(null);



 
    useEffect(() => {
        try {
            const userInfo = localStorage.getItem("user_info");
            if (userInfo) {
                const parsed = JSON.parse(userInfo);
                setUserId(parsed.userId); // chỉnh nếu backend bạn dùng field khác
            }
        } catch (err) {
            console.error("Lỗi đọc user_info:", err);
        }
    }, []);

    const sendMessage = async () => {
        if (!input.trim()) return;

        const userMsg = {
            sender: "user",
            text: input
        };

        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setLoading(true);

        try {
            const res = await axios.post(CHAT_API, {
                message: userMsg.text,
                user_id: userId
            });

            const botReply = {
                sender: "bot",
                text: res.data.reply,
                products: res.data.products || []
            };

            setMessages(prev => [...prev, botReply]);
        } catch (err) {
            console.error("Chat error:", err);
            setMessages(prev => [
                ...prev,
                { sender: "bot", text: "❌ Lỗi kết nối server!" }
            ]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Bubble */}
            {!open && (
                <button
                    onClick={() => setOpen(true)}
                    className="fixed bottom-6 right-6 w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-2xl hover:scale-105 transition z-50"
                >
                    <MessageCircle size={30} />
                </button>
            )}

            {/* Chat Box */}
            {open && (
                <div className="fixed bottom-6 right-6 w-96 h-[550px] bg-white rounded-2xl shadow-2xl border flex flex-col z-50 overflow-hidden">

                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
                        <div className="flex items-center gap-2">
                            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                                🤖
                            </div>
                            <span className="font-semibold">Trợ lý AI</span>
                        </div>
                        <button onClick={() => setOpen(false)} className="hover:opacity-80">
                            <X size={20} />
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-gray-50">
                        {messages.map((msg, idx) => (
                            <div
                                key={idx}
                                className={`flex gap-2 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                            >
                                {msg.sender === "bot" && (
                                    <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center text-sm">
                                        🤖
                                    </div>
                                )}

                                <div>
                                    <div
                                        className={`max-w-[260px] px-4 py-2 rounded-2xl text-sm shadow ${msg.sender === "user"
                                                ? "bg-blue-600 text-white rounded-br-sm"
                                                : "bg-white text-gray-800 rounded-bl-sm"
                                            }`}
                                    >
                                        {msg.text}
                                    </div>

                                    {/* Products */}
                                    {msg.products && msg.products.length > 0 && (
                                        <div className="mt-3 space-y-3">
                                            {msg.products.map((p) => (
                                                <div
                                                    key={p.product_id}
                                                    className="flex gap-3 bg-white border rounded-xl p-3 shadow hover:shadow-md transition"
                                                >
                                                    <img
                                                        src={`${API_HOST}/public/products/image/${p.image}`}
                                                        className="w-16 h-16 object-cover rounded-lg"
                                                    />
                                                    <div className="flex-1">
                                                        <p className="text-sm font-semibold line-clamp-1">
                                                            {p.product_name}
                                                        </p>
                                                        <p className="text-xs text-gray-500 line-clamp-2">
                                                            {p.description}
                                                        </p>
                                                        <p className="text-sm text-blue-600 font-bold mt-1">
                                                            {new Intl.NumberFormat("vi-VN").format(p.special_price)}₫
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {msg.sender === "user" && (
                                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm">
                                        🧑
                                    </div>
                                )}
                            </div>
                        ))}

                        {loading && (
                            <p className="text-xs text-gray-400 italic">Bot đang trả lời...</p>
                        )}
                    </div>

                    {/* Input */}
                    <div className="p-3 border-t flex gap-2 bg-white">
                        <input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                            type="text"
                            placeholder="Nhập tin nhắn..."
                            className="flex-1 border rounded-full px-4 py-2 text-sm focus:outline-none focus:ring focus:ring-blue-300"
                        />
                        <button
                            onClick={sendMessage}
                            className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-3 rounded-full hover:opacity-90 transition"
                        >
                            <Send size={18} />
                        </button>
                    </div>
                </div>
            )}
        </>
    );

}
