import { Server } from 'socket.io';
import logger from './logger.js';

let io;

export const initSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true, // 'true' reflects the request origin
            methods: ['GET', 'POST'],
            credentials: true
        },
        path: '/socket.io/'
    });

    io.on('connection', (socket) => {
        logger.info('New client socket connected', { socketId: socket.id });

        // Join room based on userId
        socket.on('join', (userId) => {
            if (!userId) {
                logger.warn('Socket tried to join with empty userId', { socketId: socket.id });
                return;
            }
            const roomName = String(userId).trim();
            socket.join(roomName);
            logger.info('Socket joined user room', { userId: roomName, socketId: socket.id });
        });

        socket.on('error', (err) => {
            logger.error('Socket error event:', { socketId: socket.id, error: err });
        });

        socket.on('disconnect', (reason) => {
            logger.info('Client socket disconnected', { socketId: socket.id, reason });
        });
    });

    return io;
};

export const getIO = () => {
    if (!io) {
        throw new Error('Socket.io not initialized!');
    }
    return io;
};

export const emitToUser = (userId, event, data) => {
    if (io) {
        const roomName = String(userId).trim();
        logger.info('Attempting to emit to user', { userId: roomName, event });
        io.to(roomName).emit(event, data);
    } else {
        logger.warn('Socket.io not initialized, cannot emit', { userId, event });
    }
};
