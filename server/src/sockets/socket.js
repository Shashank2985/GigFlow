const socketIo = require('socket.io');

let io;

const initSocket = (server) => {
    io = socketIo(server, {
        cors: {
            origin: process.env.CLIENT_URL || 'http://localhost:5173',
            methods: ['GET', 'POST'],
            credentials: true,
        },
    });

    io.on('connection', (socket) => {
        console.log('New client connected:', socket.id);

        // Join room based on user ID for private notifications
        socket.on('join_room', (userId) => {
            if (userId) {
                socket.join(userId);
                console.log(`User ${userId} joined room`);
            }
        });

        socket.on('join_gig', (gigId) => {
            if (gigId) {
                socket.join(`gig_${gigId}`);
                console.log(`Socket ${socket.id} joined gig room: gig_${gigId}`);
            }
        });

        socket.on('disconnect', () => {
            console.log('Client disconnected');
        });
    });

    return io;
};

const getIo = () => {
    if (!io) {
        throw new Error('Socket.io not initialized!');
    }
    return io;
};

module.exports = { initSocket, getIo };
