import { io, Socket } from 'socket.io-client';

const getSocketUrl = () => {
    let url = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    // Remove /api suffix if present to connect to base socket.io server
    return url.replace(/\/api$/, '');
};

const SOCKET_URL = getSocketUrl();

class SocketService {
    private socket: Socket | null = null;

    connect(userId: string) {
        if (!this.socket) {
            console.log('[SocketService] Connecting to:', SOCKET_URL, 'for user:', userId);
            this.socket = io(SOCKET_URL, {
                withCredentials: true,
                transports: ['websocket', 'polling'], // Allow polling if websocket fails
                reconnection: true,
                reconnectionAttempts: 5,
                reconnectionDelay: 2000
            });

            this.socket.on('connect', () => {
                console.log('[SocketService] Connected! SocketID:', this.socket?.id);
                this.socket?.emit('join', userId);
            });

            this.socket.on('connect_error', (err) => {
                console.error('[SocketService] Connection Error:', err.message);
            });

            this.socket.on('error', (err) => {
                console.error('[SocketService] Socket Error:', err);
            });

            this.socket.on('disconnect', (reason) => {
                console.log('[SocketService] Disconnected:', reason);
            });
        } else {
            console.log('[SocketService] Already connected, re-joining room for:', userId);
            this.socket.emit('join', userId);
        }

        return this.socket;
    }

    joinRoom(userId: string) {
        this.socket?.emit('join', userId);
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }

    on(event: string, callback: (data: any) => void) {
        this.socket?.on(event, callback);
    }

    off(event: string) {
        this.socket?.off(event);
    }

    emit(event: string, data: any) {
        this.socket?.emit(event, data);
    }
}

export const socketService = new SocketService();
