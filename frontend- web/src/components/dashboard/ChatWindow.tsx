"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Send, Paperclip, MoreVertical, Smile, Search, Phone, Video, CreditCard, ShieldCheck, Briefcase, Check, X, AlertCircle } from 'lucide-react';
import { messageService, Message, Thread } from '@/lib/services/messageService';
import { useToast } from '@/components/ui/Toast';
import { socketService } from '@/lib/socket';
import { useAuthStore } from '@/store/authStore';
import { notificationService } from '@/lib/services/notificationService';
import { businessService } from '@/lib/services/businessService';
import { creatorService } from '@/lib/services/creatorService';
import { clsx } from 'clsx';

import { useSearchParams } from 'next/navigation';

interface ChatWindowProps {
    role?: 'creator' | 'business';
}

export default function ChatWindow({ role = 'creator' }: ChatWindowProps) {
    const { showToast } = useToast();
    const searchParams = useSearchParams();
    const targetThreadId = searchParams.get('threadId');

    const [threads, setThreads] = useState<Thread[]>([]);
    const [activeThread, setActiveThread] = useState<Thread | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSocketConnected, setIsSocketConnected] = useState(false);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [paymentAmount, setPaymentAmount] = useState('');
    const [cardStatuses, setCardStatuses] = useState<Record<string, string>>({});
    const scrollRef = useRef<HTMLDivElement>(null);

    const { user } = useAuthStore();

    useEffect(() => {
        if (!user) {
            console.log('[ChatWindow] No user found in store');
            return;
        }

        console.log('[ChatWindow] Initializing socket. UserID:', user.id, 'ActiveThreadID:', activeThread?.id);
        const socket = socketService.connect(user.id);

        if (socket) {
            console.log('[ChatWindow] Socket instance obtained. Connected:', socket.connected);
            setIsSocketConnected(socket.connected);

            socket.on('connect', () => {
                console.log('[ChatWindow] Socket connected event fired');
                setIsSocketConnected(true);
            });

            socket.on('disconnect', (reason) => {
                console.log('[ChatWindow] Socket disconnected event fired. Reason:', reason);
                setIsSocketConnected(false);
            });
        }

        const handleNewMessage = (data: { threadId: string, message: any }) => {
            console.log('[ChatWindow] Real-time message event received!', data);

            if (activeThread) {
                console.log(`[ChatWindow] Match check: data.threadId(${data.threadId}) === activeThread.id(${activeThread.id}) -> ${String(data.threadId) === String(activeThread.id)}`);
            } else {
                console.log('[ChatWindow] No active thread selected, ignoring match check');
            }

            if (activeThread && String(data.threadId) === String(activeThread.id)) {
                console.log('[ChatWindow] Thread IDs match! Appending message.');
                const newMsg: Message = {
                    id: data.message.id,
                    senderId: data.message.sender_id,
                    text: data.message.message,
                    timestamp: new Date(data.message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    isMe: data.message.sender_id === user.id
                };
                setMessages(prev => {
                    // Avoid duplicate messages if local add and socket add happen together
                    if (prev.some(m => String(m.id) === String(newMsg.id))) {
                        console.log('[ChatWindow] Socket message duplicate of API result, skipping');
                        return prev;
                    }
                    return [...prev, newMsg];
                });
            } else {
                console.log('[ChatWindow] Thread IDs do not match or no active thread. data.threadId:', data.threadId);
            }

            // Always reload threads list to update sidebar (last message snippet)
            loadThreads();
        };

        socketService.on('new_message', handleNewMessage);

        return () => {
            console.log('[ChatWindow] Cleaning up socket listener');
            socketService.off('new_message');
        };
    }, [user, activeThread]);

    async function loadThreads() {
        const data = await messageService.getThreads();

        // Check for deep-linked thread
        if (targetThreadId && !activeThread) {
            const existing = data.find(t => t.id === targetThreadId);
            if (existing) {
                setActiveThread(existing);
            }
        }

        setThreads(data);
        if (!activeThread && data.length > 0) {
            setActiveThread(data[0]);
        }
        setIsLoading(false);
    }

    useEffect(() => {
        loadThreads();
    }, [targetThreadId]);

    useEffect(() => {
        if (activeThread) {
            const currentId = (activeThread as Thread).id;
            async function loadMessages() {
                const data = await messageService.getMessages(currentId);
                setMessages(data);
                // Also mark notifications as read for this thread
                notificationService.markMessagesAsRead(currentId);
            }
            loadMessages();
        }
    }, [activeThread]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    useEffect(() => {
        if (messages.length === 0) return;

        const applicationIds = messages
            .filter(m => m.text.startsWith('SYSTEM_CARD:'))
            .map(m => {
                try {
                    return JSON.parse(m.text.replace('SYSTEM_CARD:', '')).applicationId;
                } catch {
                    return null;
                }
            })
            .filter(id => !!id);

        if (applicationIds.length === 0) return;

        const fetchStatuses = async () => {
            try {
                const service = user?.role === 'business' ? businessService : creatorService;
                const statuses = await service.getApplicationStatuses(applicationIds);
                const statusMap: Record<string, string> = {};
                statuses.forEach((s: any) => {
                    statusMap[s.id] = s.status;
                });
                setCardStatuses(statusMap);
            } catch (error) {
                console.error('Failed to fetch application statuses', error);
            }
        };

        fetchStatuses();
    }, [messages, user?.role]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputText.trim() || !activeThread) return;

        const text = inputText;
        setInputText('');

        try {
            const result = await messageService.sendMessage(activeThread.id, text);
            if (result) {
                console.log('[ChatWindow] Message sent via API, adding to state safely');
                setMessages(prev => {
                    if (prev.some(m => String(m.id) === String(result.id))) {
                        console.log('[ChatWindow] API result duplicate of socket message, skipping');
                        return prev;
                    }
                    return [...prev, result];
                });
                loadThreads(); // Update sidebar
            }
        } catch (error) {
            showToast("Failed to send message", "error");
        }
    };

    const handleSendPayment = () => {
        if (!paymentAmount || isNaN(Number(paymentAmount))) return;

        const paymentMessage: Message = {
            id: Date.now().toString(),
            senderId: 'me',
            text: `PAYMENT_REQUEST:${paymentAmount}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isMe: true
        };

        setMessages([...messages, paymentMessage]);
        setIsPaymentModalOpen(false);
        setPaymentAmount('');
        showToast(`Payment request for $${paymentAmount} sent!`, "success");
    };

    const handleCardAction = async (action: 'accept' | 'reject', cardData: any) => {
        showToast(`${action === 'accept' ? 'Accepting' : 'Rejecting'} campaign...`, "info");
        try {
            if (user?.role === 'business') {
                if (action === 'accept') {
                    await businessService.acceptCreator(cardData.applicationId);
                } else {
                    await businessService.rejectCreator(cardData.applicationId);
                }
            } else {
                if (action === 'accept') {
                    await creatorService.acceptInvite(cardData.campaignId);
                } else {
                    await creatorService.rejectInvite(cardData.campaignId);
                }
            }
            showToast(`Campaign ${action}ed successfully!`, "success");

            // Reload messages to show the updated state if possible
            if (activeThread) {
                const updatedMessages = await messageService.getMessages(activeThread.id);
                setMessages(updatedMessages);
            }
        } catch (error: any) {
            console.error('Card action failed:', error);
            const errorMessage = error.response?.data?.message || `Failed to ${action} campaign`;
            showToast(errorMessage, "error");
        }
    };

    return (
        <div className="flex bg-card border border-border rounded-xl h-[calc(100vh-12rem)] overflow-hidden shadow-2xl">
            {/* Sidebar - Threads */}
            <div className="w-80 border-r border-border flex flex-col bg-charcoal/30">
                <div className="p-4 border-b border-border">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                        <input
                            placeholder="Search conversations..."
                            className="w-full bg-background/50 border border-border rounded-lg py-2 pl-10 pr-4 text-xs outline-none focus:border-primary transition-all"
                        />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {threads.map((thread) => (
                        <div
                            key={thread.id}
                            onClick={() => setActiveThread(thread)}
                            className={clsx(
                                "p-4 flex gap-3 cursor-pointer transition-all border-l-2",
                                activeThread?.id === thread.id
                                    ? "bg-primary/5 border-primary"
                                    : "bg-transparent border-transparent hover:bg-forest/10"
                            )}
                        >
                            <div className="relative">
                                <img src={thread.participantAvatar} className="w-12 h-12 rounded-full border border-border" alt="" />
                                {thread.unreadCount > 0 && (
                                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-primary rounded-full border-2 border-card" />
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                    <h4 className="font-bold text-sm truncate">{thread.participantName}</h4>
                                    <span className="text-[10px] text-muted-foreground">{thread.lastTimestamp}</span>
                                </div>
                                <p className="text-xs text-muted-foreground truncate">{thread.lastMessage}</p>
                                {thread.dealTitle && (
                                    <span className="inline-block mt-2 px-1.5 py-0.5 rounded bg-forest/20 text-primary text-[9px] font-bold uppercase tracking-wider truncate max-w-full">
                                        {thread.dealTitle}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col bg-background/20 relative">
                {!activeThread ? (
                    <div className="flex-1 flex items-center justify-center text-muted-foreground flex-col gap-4">
                        <MessageSquare size={48} className="opacity-20" />
                        <p>Select a thread to start messaging</p>
                    </div>
                ) : (
                    <>
                        {/* Header */}
                        <div className="h-16 border-b border-border flex items-center justify-between px-6 bg-card/50 backdrop-blur-md">
                            <div className="flex items-center gap-3">
                                <img src={activeThread.participantAvatar} className="w-10 h-10 rounded-full border border-border" alt="" />
                                <div>
                                    <h4 className="font-bold text-sm">{activeThread.participantName}</h4>
                                    <p className="text-[10px] text-primary font-medium">Online • {activeThread.dealTitle || 'Direct Message'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 text-muted-foreground">
                                <button className="hover:text-primary transition-colors"><Phone size={20} /></button>
                                <button className="hover:text-primary transition-colors"><Video size={20} /></button>
                                <button className="hover:text-primary transition-colors"><MoreVertical size={20} /></button>
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div
                            ref={scrollRef}
                            className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col scroll-smooth"
                        >
                            <div className="text-center">
                                <span className="text-[10px] text-muted-foreground uppercase tracking-widest bg-forest/20 px-3 py-1 rounded-full">Conversation Started</span>
                            </div>

                            {messages.map((msg) => {
                                const isMe = msg.senderId === user?.id;
                                const isPayment = msg.text.startsWith('PAYMENT_REQUEST:');
                                const isSystemCard = msg.text.startsWith('SYSTEM_CARD:');
                                const amount = isPayment ? msg.text.split(':')[1] : '';

                                let cardData: any = null;
                                if (isSystemCard) {
                                    try {
                                        cardData = JSON.parse(msg.text.replace('SYSTEM_CARD:', ''));
                                    } catch (e) {
                                        console.error('Failed to parse systematic card data', e);
                                    }
                                }

                                if (isSystemCard && !cardData) return null;

                                return (
                                    <div
                                        key={msg.id}
                                        className={clsx(
                                            "max-w-[70%] space-y-1",
                                            isMe ? "self-end items-end" : "self-start items-start"
                                        )}
                                    >
                                        <div className={clsx(
                                            "p-4 rounded-2xl text-sm shadow-lg",
                                            isPayment || isSystemCard ? "bg-charcoal border-2 border-primary/30 p-0 overflow-hidden min-w-[300px]" :
                                                isMe
                                                    ? "bg-primary text-secondary font-medium rounded-tr-none shadow-primary/10"
                                                    : "bg-charcoal border border-border rounded-tl-none"
                                        )}>
                                            {isPayment ? (
                                                <div className="flex flex-col">
                                                    <div className="bg-primary/10 p-4 border-b border-primary/20 flex justify-between items-center">
                                                        <div className="flex items-center gap-2">
                                                            <CreditCard size={16} className="text-primary" />
                                                            <span className="text-[10px] font-black uppercase tracking-widest text-primary">Escrow Payment</span>
                                                        </div>
                                                        <ShieldCheck size={16} className="text-primary opacity-50" />
                                                    </div>
                                                    <div className="p-6 text-center space-y-4">
                                                        <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest">Requested Amount</p>
                                                        <h3 className="text-4xl font-black italic">${Number(amount).toLocaleString()}</h3>
                                                        {!isMe && (
                                                            <Button className="w-full h-12 italic font-black uppercase tracking-widest" onClick={() => showToast("Processing Escrow Payment...", "success")}>
                                                                Approve & Pay
                                                            </Button>
                                                        )}
                                                        {isMe && (
                                                            <div className="text-[10px] font-black italic text-primary uppercase bg-primary/5 py-2 rounded">
                                                                Awaiting Brand Approval
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            ) : isSystemCard ? (
                                                <div className="flex flex-col">
                                                    <div className="bg-primary/10 p-4 border-b border-primary/20 flex justify-between items-center">
                                                        <div className="flex items-center gap-2">
                                                            <Briefcase size={16} className="text-primary" />
                                                            <span className="text-[10px] font-black uppercase tracking-widest text-primary">
                                                                {cardData.type === 'INVITE' ? 'Campaign Invitation' : 'Campaign Application'}
                                                            </span>
                                                        </div>
                                                        <div className={clsx(
                                                            "px-2 py-0.5 rounded text-secondary text-[8px] font-black uppercase tracking-widest",
                                                            (cardStatuses[cardData.applicationId] || 'pending') === 'accepted' ? "bg-green-500" :
                                                                (cardStatuses[cardData.applicationId] || 'pending') === 'rejected' ? "bg-destructive" : "bg-primary"
                                                        )}>
                                                            {cardStatuses[cardData.applicationId] || 'pending'}
                                                        </div>
                                                    </div>
                                                    <div className="p-6 space-y-4">
                                                        <div>
                                                            <h3 className="text-lg font-black italic mb-1 truncate">{cardData.title}</h3>
                                                            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest flex items-center gap-1">
                                                                <span className="text-primary">$</span> {cardData.budget?.toLocaleString() || '---'} Budget
                                                            </p>
                                                        </div>

                                                        <div className="flex gap-2">
                                                            {(cardStatuses[cardData.applicationId] || 'pending') === 'pending' || (cardStatuses[cardData.applicationId] || 'pending') === 'invited' || (cardStatuses[cardData.applicationId] || 'pending') === 'applied' ? (
                                                                <>
                                                                    <Button
                                                                        variant="outline"
                                                                        className="flex-1 h-10 text-[10px] font-black uppercase tracking-widest border-white/10 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30"
                                                                        onClick={() => handleCardAction('reject', cardData)}
                                                                    >
                                                                        <X size={14} className="mr-1" /> Reject
                                                                    </Button>
                                                                    <Button
                                                                        className="flex-1 h-10 text-[10px] font-black uppercase tracking-widest"
                                                                        onClick={() => handleCardAction('accept', cardData)}
                                                                    >
                                                                        <Check size={14} className="mr-1" /> Accept
                                                                    </Button>
                                                                </>
                                                            ) : (
                                                                <div className="flex-1 py-3 text-center bg-white/5 rounded-lg border border-white/5">
                                                                    <span className={clsx(
                                                                        "text-[10px] font-black uppercase tracking-widest italic flex items-center justify-center gap-2",
                                                                        cardStatuses[cardData.applicationId] === 'accepted' ? "text-primary" : "text-destructive"
                                                                    )}>
                                                                        {cardStatuses[cardData.applicationId] === 'accepted' ? <Check size={14} /> : <X size={14} />}
                                                                        Invitation {cardStatuses[cardData.applicationId]}
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="px-6 py-3 bg-white/5 border-t border-white/5 flex items-center gap-2 justify-center">
                                                        <AlertCircle size={12} className="text-muted-foreground" />
                                                        <p className="text-[9px] text-muted-foreground font-medium italic">Selecting "Accept" will create an active collaboration.</p>
                                                    </div>
                                                </div>
                                            ) : (
                                                msg.text
                                            )}
                                        </div>
                                        <span className="text-[10px] text-muted-foreground px-1">{msg.timestamp}</span>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Input Area */}
                        <form
                            onSubmit={handleSendMessage}
                            className="p-4 border-t border-border bg-card/30"
                        >
                            <div className="flex items-center gap-3 bg-charcoal/50 border border-border rounded-xl px-4 py-2 focus-within:border-primary/50 transition-all">
                                {role === 'business' && (
                                    <button
                                        type="button"
                                        onClick={() => setIsPaymentModalOpen(true)}
                                        className="text-muted-foreground hover:text-primary transition-colors tooltip flex items-center gap-1 group"
                                    >
                                        <CreditCard size={20} />
                                        <span className="hidden lg:inline text-[8px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Pay</span>
                                    </button>
                                )}
                                <button type="button" className="text-muted-foreground hover:text-primary transition-colors">
                                    <Paperclip size={20} />
                                </button>
                                <input
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    placeholder="Type your message here..."
                                    className="flex-1 bg-transparent border-none outline-none py-2 text-sm"
                                />
                                <button type="button" className="text-muted-foreground hover:text-primary transition-colors">
                                    <Smile size={20} />
                                </button>
                                <Button
                                    size="sm"
                                    type="submit"
                                    className="h-10 w-10 p-0 rounded-lg shrink-0"
                                >
                                    <Send size={18} />
                                </Button>
                            </div>
                        </form>

                        {/* Payment Modal */}
                        {isPaymentModalOpen && (
                            <div className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-background/80 backdrop-blur-sm">
                                <Card className="w-full max-w-sm bg-charcoal border-primary/20 shadow-2xl p-8 space-y-6">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center text-primary">
                                            <CreditCard size={20} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold">Initiate Payment</h3>
                                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-black">Escrow Secured</p>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Amount (USD)</label>
                                            <input
                                                type="text"
                                                value={paymentAmount}
                                                onChange={(e) => setPaymentAmount(e.target.value)}
                                                placeholder="0.00"
                                                className="w-full bg-background border border-border rounded-xl px-4 py-4 text-2xl font-black italic outline-none focus:border-primary"
                                            />
                                        </div>
                                        <div className="flex gap-3">
                                            <Button variant="outline" className="flex-1 h-12 font-bold uppercase italic text-xs" onClick={() => setIsPaymentModalOpen(false)}>Cancel</Button>
                                            <Button className="flex-1 h-12 font-black uppercase italic text-xs" onClick={handleSendPayment}>Send Request</Button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 justify-center text-[10px] text-muted-foreground font-medium">
                                        <ShieldCheck size={14} className="text-primary" />
                                        Funds will be locked in escrow till delivery.
                                    </div>
                                </Card>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

const MessageSquare = ({ size, className }: any) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
);
