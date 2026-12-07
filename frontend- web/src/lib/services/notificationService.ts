"use client";

import api from '../api';
import { socketService } from '../socket';
import { useAuthStore } from '@/store/authStore';

export type NotificationType = 'deal' | 'message' | 'system' | 'payment';

export interface Notification {
    id: string;
    title: string;
    description: string;
    timestamp: string;
    isRead: boolean;
    type: NotificationType;
    link?: string;
}

class NotificationService {
    private notifications: Notification[] = [];
    private listeners: ((notifications: Notification[]) => void)[] = [];

    async fetchNotifications(): Promise<void> {
        try {
            const user = useAuthStore.getState().user;
            if (user) {
                // Initialize socket connection for notifications if not already connected
                const socket = socketService.connect(user.id);

                // Add listener for real-time notifications
                socketService.off('notification'); // Prevent duplicate listeners
                socketService.on('notification', (n: any) => {
                    console.log('[NotificationService] Real-time notification received:', n);
                    const newNotif: Notification = {
                        id: n.id,
                        title: n.title || 'New Notification',
                        description: n.message || n.payload?.description || '',
                        timestamp: 'Just now',
                        isRead: false,
                        type: n.type || 'system',
                        link: n.payload?.link || n.link
                    };

                    this.notifications = [newNotif, ...this.notifications];
                    this.notifyListeners();
                });
            }

            const response = await api.get('/notifications');
            // Backend format mapping
            this.notifications = response.data.data.map((n: any) => ({
                id: n.id,
                title: n.title || 'Notification',
                description: n.message || n.payload?.description || '',
                timestamp: this.formatDate(n.created_at),
                isRead: n.is_read || n.read_at !== null,
                type: n.type || 'system',
                link: n.payload?.link || n.link
            }));
            this.notifyListeners();
        } catch (error) {
            console.error('Failed to fetch notifications', error);
        }
    }

    getNotifications(): Notification[] {
        return this.notifications;
    }

    getUnreadCount(): number {
        return this.notifications.filter(n => !n.isRead).length;
    }

    async markAsRead(id: string): Promise<void> {
        try {
            await api.patch('/notifications/mark-read', { notificationId: id });
            this.notifications = this.notifications.map(n =>
                n.id === id ? { ...n, isRead: true } : n
            );
            this.notifyListeners();
        } catch (error) {
            console.error('Failed to mark notification as read', error);
        }
    }

    async markAllAsRead(): Promise<void> {
        try {
            await api.patch('/notifications/mark-all-read');
            this.notifications = this.notifications.map(n => ({ ...n, isRead: true }));
            this.notifyListeners();
        } catch (error) {
            console.error('Failed to mark all notifications as read', error);
        }
    }

    async markMessagesAsRead(threadId: string): Promise<void> {
        try {
            await api.patch('/notifications/mark-messages-read', { threadId });
            // Update local state: find notifications of type 'message' with this threadId in link
            this.notifications = this.notifications.map(n => {
                if (n.type === 'message' && n.link?.includes(`threadId=${threadId}`)) {
                    return { ...n, isRead: true };
                }
                return n;
            });
            this.notifyListeners();
        } catch (error) {
            console.error('Failed to mark message notifications as read', error);
        }
    }

    subscribe(listener: (notifications: Notification[]) => void): () => void {
        this.listeners.push(listener);
        // If we have notifications, call listener immediately
        if (this.notifications.length > 0) {
            listener(this.notifications);
        } else {
            // Otherwise, fetch them
            this.fetchNotifications();
        }

        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    private notifyListeners(): void {
        this.listeners.forEach(listener => listener(this.notifications));
    }

    private formatDate(dateStr: string): string {
        const date = new Date(dateStr);
        const now = new Date();
        const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

        if (diffInSeconds < 60) return 'Just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} mins ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
        return date.toLocaleDateString();
    }
}

export const notificationService = new NotificationService();
