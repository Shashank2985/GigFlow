import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socket;

export const initiateSocketConnection = (token) => {
    socket = io(SOCKET_URL, {
        withCredentials: true,
        extraHeaders: {
            Authorization: `Bearer ${token}`,
        },
    });
    console.log('Connecting socket...');
};

export const disconnectSocket = () => {
    console.log('Disconnecting socket...');
    if (socket) socket.disconnect();
};

export const joinUserRoom = (userId) => {
    if (socket && userId) {
        socket.emit('join_room', userId);
    }
};

export const getSocket = () => socket;
