import api from '../api';
import { getFullUrl } from '../utils/url';

export interface Message {
    id: string;
    senderId: string;
    text: string;
    timestamp: string;
    isMe: boolean;
}

export interface Thread {
    id: string;
    participantName: string;
    participantAvatar: string;
    lastMessage: string;
    lastTimestamp: string;
    unreadCount: number;
    dealTitle?: string;
}

export const messageService = {
    getThreads: async (): Promise<Thread[]> => {
        try {
            const response = await api.get('/chat/threads');
            return response.data.data.map((thread: any) => ({
                id: thread.id,
                participantName: thread.participant?.name || 'User',
                participantAvatar: getFullUrl(thread.participant?.avatar_url) || `https://api.dicebear.com/7.x/avataaars/svg?seed=${thread.participant?.name || thread.id}`,
                lastMessage: thread.last_message?.message || '',
                lastTimestamp: thread.last_message?.created_at ? new Date(thread.last_message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
                unreadCount: thread.unread_count || 0,
                dealTitle: thread.campaign?.title
            }));
        } catch (error) {
            console.error('Failed to fetch threads', error);
            return [];
        }
    },

    getMessages: async (threadId: string): Promise<Message[]> => {
        try {
            const response = await api.get(`/chat/threads/${threadId}`);
            return response.data.data.messages.map((msg: any) => ({
                id: msg.id,
                senderId: msg.sender_id,
                text: msg.message,
                timestamp: new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                isMe: false // This will be handled by the UI based on auth state
            })).reverse();
        } catch (error) {
            console.error('Failed to fetch messages', error);
            return [];
        }
    },

    sendMessage: async (threadId: string, text: string): Promise<Message | null> => {
        try {
            const response = await api.post('/chat/send-message', {
                threadId,
                message: text
            });
            const msg = response.data.data;
            return {
                id: msg.id,
                senderId: msg.sender_id,
                text: msg.message,
                timestamp: new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                isMe: true
            };
        } catch (error) {
            console.error('Failed to send message', error);
            return null;
        }
    },

    startConversation: async (creatorId: string, businessId: string, campaignId?: string): Promise<Thread | null> => {
        try {
            const response = await api.post('/chat/start', {
                creatorId,
                businessId,
                campaignId
            });
            const thread = response.data.data;
            return {
                id: thread.id,
                participantName: thread.participant?.name || 'User',
                participantAvatar: getFullUrl(thread.participant?.avatar_url) || `https://api.dicebear.com/7.x/avataaars/svg?seed=${thread.participant?.name || thread.id}`,
                lastMessage: '',
                lastTimestamp: 'Just now',
                unreadCount: 0,
                dealTitle: thread.campaign?.title
            };
        } catch (error) {
            console.error('Failed to start conversation', error);
            return null;
        }
    }
};
