import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getMessages, sendMessage, addMessage } from '../store/message.slice';
import { getSocket } from '../socket';

const ChatBox = ({ gigId, currentUserId, fullHeight = false }) => {
    const dispatch = useDispatch();
    const { messages, isLoading } = useSelector((state) => state.message);
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        dispatch(getMessages(gigId));
        scrollToBottom();
    }, [dispatch, gigId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        const socket = getSocket();
        if (socket) {
            socket.emit('join_gig', gigId);

            socket.on('new_message', (message) => {
                if (message.gigId === gigId) {
                    dispatch(addMessage(message));
                }
            });

            return () => {
                socket.off('new_message');
            };
        }
    }, [gigId, dispatch]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        dispatch(sendMessage({ gigId, message: newMessage }));
        setNewMessage('');
    };

    const formatTime = (dateString) => {
        return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className={`card p-0 overflow-hidden flex flex-col ${fullHeight ? 'h-full border-none shadow-none rounded-none' : 'h-[500px] border border-gray-200 shadow-sm rounded-2xl'}`}>
            <div className="bg-white p-4 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-bold text-gray-900 text-lg">Messages</h3>
                <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full">Real-time</span>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-gray-50 space-y-4 custom-scrollbar">
                {isLoading && messages.length === 0 ? (
                    <div className="text-center text-gray-500 mt-10">Loading messages...</div>
                ) : messages.length === 0 ? (
                    <div className="text-center text-gray-400 mt-10 flex flex-col items-center">
                        <svg className="w-12 h-12 mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
                        <p>No messages yet. Start the conversation!</p>
                    </div>
                ) : (
                    messages.map((msg) => {
                        const isMyMessage = msg.senderId === currentUserId;
                        return (
                            <div key={msg._id} className={`flex ${isMyMessage ? 'justify-end' : 'justify-start'}`}>
                                <div
                                    className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${isMyMessage
                                        ? 'bg-[#14a800] text-white rounded-tr-none'
                                        : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                                        }`}
                                >
                                    <p>{msg.message}</p>
                                    <div className={`text-[10px] mt-1 text-right ${isMyMessage ? 'text-green-100' : 'text-gray-400'}`}>
                                        {formatTime(msg.createdAt)}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-100 relative">
                <div className="relative">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="w-full pl-5 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#14a800] focus:bg-white transition-all text-sm"
                    />
                    <button
                        type="submit"
                        disabled={!newMessage.trim()}
                        className={`absolute right-2 top-1.5 p-1.5 rounded-full transition-colors ${newMessage.trim() ? 'bg-[#14a800] text-white hover:bg-[#14a800] hover:bg-upwork-green-hover' : 'bg-gray-200 text-gray-400'
                            }`}
                    >
                        <svg className="w-5 h-5 transform rotate-90" fill="currentColor" viewBox="0 0 20 20"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"></path></svg>
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ChatBox;
