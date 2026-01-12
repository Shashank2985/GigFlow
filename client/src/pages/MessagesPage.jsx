import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getConversations, getMessages, reset, addMessage } from '../store/message.slice';
import ChatBox from '../components/ChatBox';
import { getSocket } from '../socket';

const MessagesPage = () => {
    const dispatch = useDispatch();
    const { conversations, isLoading, messages } = useSelector((state) => state.message);
    const { user } = useSelector((state) => state.auth);
    const [selectedConversation, setSelectedConversation] = useState(null);

    useEffect(() => {
        dispatch(getConversations());
        return () => {
            dispatch(reset());
        };
    }, [dispatch]);

    useEffect(() => {
        if (selectedConversation) {
            dispatch(getMessages(selectedConversation.gigId));
        }
    }, [selectedConversation, dispatch]);

    useEffect(() => {
        const socket = getSocket();
        if (socket && selectedConversation) {
            socket.emit('join_gig', selectedConversation.gigId);

            socket.on('new_message', (message) => {
                if (message.gigId === selectedConversation.gigId) {
                    dispatch(addMessage(message));
                }
            });

            return () => {
                socket.off('new_message');
            };
        }
    }, [selectedConversation, dispatch]);

    const handleSelectConversation = (conv) => {
        setSelectedConversation(conv);
    };

    return (
        <div className="max-w-7xl mx-auto h-[calc(100vh-120px)] flex bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Sidebar */}
            <div className="w-full md:w-80 border-r border-gray-100 flex flex-col h-full bg-gray-50">
                <div className="p-6 border-b border-gray-100 bg-white">
                    <h2 className="text-xl font-bold text-gray-900">Messages</h2>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {isLoading && conversations.length === 0 ? (
                        <div className="p-6 text-center text-gray-500 text-sm">Loading conversations...</div>
                    ) : conversations.length === 0 ? (
                        <div className="p-10 text-center text-gray-400">
                            <svg className="w-12 h-12 mx-auto mb-4 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
                            <p className="text-sm">No conversations found.</p>
                        </div>
                    ) : (
                        conversations.map((conv) => (
                            <button
                                key={conv.gigId}
                                onClick={() => handleSelectConversation(conv)}
                                className={`w-full p-4 flex gap-3 items-start border-b border-gray-100 transition-colors text-left ${selectedConversation?.gigId === conv.gigId ? 'bg-white border-l-4 border-l-upwork-green shadow-sm' : 'hover:bg-gray-100'}`}
                            >
                                <div className="w-10 h-10 rounded-full bg-upwork-green text-white flex-shrink-0 flex items-center justify-center font-bold text-sm">
                                    {(conv.otherUser?.name || 'U').charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-1">
                                        <h3 className="font-bold text-sm text-gray-900 truncate pr-2">{conv.otherUser?.name}</h3>
                                        <span className="text-[10px] text-gray-400 whitespace-nowrap">
                                            {new Date(conv.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 font-medium truncate mb-1">{conv.gigTitle}</p>
                                    <p className="text-xs text-gray-400 truncate">{conv.latestMessage}</p>
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col h-full bg-white relative">
                {selectedConversation ? (
                    <div className="h-full flex flex-col">
                        <div className="p-4 border-b border-gray-100 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-upwork-green text-white flex items-center justify-center font-bold text-sm">
                                {selectedConversation.otherUser?.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900">{selectedConversation.otherUser?.name}</h3>
                                <p className="text-xs text-gray-500">{selectedConversation.gigTitle}</p>
                            </div>
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <ChatBox gigId={selectedConversation.gigId} currentUserId={user._id} fullHeight={true} />
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-10 text-gray-400 bg-gray-50">
                        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-sm mb-6 border border-gray-100 font-bold p-10">
                            <svg className="w-16 h-16 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
                        </div>
                        <h2 className="text-xl font-bold text-gray-700 mb-2">Your Messages</h2>
                        <p className="text-sm max-w-xs text-center">Select a conversation from the sidebar to start chatting with your clients or freelancers.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MessagesPage;
