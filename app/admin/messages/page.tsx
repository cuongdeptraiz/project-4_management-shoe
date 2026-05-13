'use client';

import { useState, useEffect, useRef } from 'react';
import { AdminLayout } from '@/components/layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send, MessageSquare, Loader2, Check, CheckCheck } from 'lucide-react';
import { useChatConversations, useChatConversation, useSendChatMessage } from '@/hooks';
import { useSocket } from '@/providers';
import type { Conversation, Message } from '@/types';
import { formatTimeAgo } from '@/utils/utils';

export default function AdminMessagesPage() {
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [message, setMessage] = useState('');
    const { data: conversationsResponse, isLoading } = useChatConversations();
    const { data: conversationResponse } = useChatConversation(selectedUserId || '');
    const sendMessageMutation = useSendChatMessage(selectedUserId || '');
    const { isConnected } = useSocket();
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const conversations = conversationsResponse?.data || [];
    const conversationData = conversationResponse?.data;
    const conversationMessages = conversationData?.messages || [];
    const selectedUser = conversationData?.otherUser;

    // Tự động cuộn tin nhắn
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [conversationMessages]);

    const handleSendMessage = async () => {
        if (!message.trim() || !selectedUserId) return;

        try {
            await sendMessageMutation.mutateAsync(message);
            setMessage('');
        } catch (error) {
            console.log(error);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Tin nhắn</h1>
                        <p className="text-muted-foreground mt-2">Quản lý tin nhắn từ khách hàng</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                        <span className="text-sm text-muted-foreground">
                            {isConnected ? 'Đang kết nối' : 'Ngoại tuyến'}
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Conversations List */}
                    <Card className="lg:col-span-1">
                        <CardHeader>
                            <CardTitle>Cuộc trò chuyện</CardTitle>
                            <CardDescription>{conversations.length} cuộc trò chuyện</CardDescription>
                        </CardHeader>
                        <CardContent className="p-0">
                            {isLoading ? (
                                <div className="space-y-2 p-4">
                                    {[1, 2, 3].map((i) => (
                                        <Skeleton key={i} className="h-16 w-full" />
                                    ))}
                                </div>
                            ) : conversations.length === 0 ? (
                                <div className="text-center py-12 text-muted-foreground">
                                    <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                    <p>Chưa có tin nhắn nào</p>
                                </div>
                            ) : (
                                <ScrollArea className="h-150">
                                    {conversations.map((conv: Conversation) => (
                                        <button
                                            key={conv.partner.id}
                                            onClick={() => setSelectedUserId(conv.partner.id)}
                                            className={`w-full p-4 text-left hover:bg-muted transition-colors border-b ${
                                                selectedUserId === conv.partner.id ? 'bg-muted' : ''
                                            }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <Avatar>
                                                    <AvatarFallback className="bg-primary/10 text-primary">
                                                        {conv.partner.name.slice(0, 2).toUpperCase()}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <p className="font-medium truncate">{conv.partner.name}</p>
                                                        {conv.unreadCount > 0 && (
                                                            <Badge
                                                                variant="destructive"
                                                                className="ml-2 h-5 min-w-5 flex items-center justify-center"
                                                            >
                                                                {conv.unreadCount}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-muted-foreground truncate">
                                                        {conv.lastMessage.content}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        {formatTimeAgo(conv.lastMessage.createdAt)}
                                                    </p>
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </ScrollArea>
                            )}
                        </CardContent>
                    </Card>

                    {/* Chat Window */}
                    <Card className="lg:col-span-2 flex flex-col h-175">
                        {selectedUserId ? (
                            <>
                                <CardHeader className="border-b">
                                    <div className="flex items-center gap-3">
                                        <Avatar>
                                            <AvatarFallback className="bg-primary/10 text-primary">
                                                {selectedUser?.name?.slice(0, 2).toUpperCase() || 'KH'}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <CardTitle>{selectedUser?.name || 'Khách hàng'}</CardTitle>
                                            <CardDescription>{selectedUser?.email || ''}</CardDescription>
                                        </div>
                                    </div>
                                </CardHeader>

                                <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                                    {conversationMessages.length === 0 ? (
                                        <div className="text-center py-12 text-muted-foreground">
                                            <p>Chưa có tin nhắn nào trong cuộc trò chuyện này</p>
                                        </div>
                                    ) : (
                                        <>
                                            {conversationMessages.map((msg: Message) => {
                                                const isSentByMe = msg.receiverId === selectedUserId;
                                                return (
                                                    <div
                                                        key={msg.id}
                                                        className={`flex ${
                                                            isSentByMe ? 'justify-end' : 'justify-start'
                                                        }`}
                                                    >
                                                        <div
                                                            className={`max-w-[80%] rounded-lg px-4 py-2 ${
                                                                isSentByMe
                                                                    ? 'bg-primary text-primary-foreground'
                                                                    : 'bg-muted'
                                                            }`}
                                                        >
                                                            <p className="text-sm whitespace-pre-wrap wrap-break-word">
                                                                {msg.content}
                                                            </p>
                                                            <div className="flex items-center gap-1.5 mt-1">
                                                                <p
                                                                    className={`text-xs ${
                                                                        isSentByMe
                                                                            ? 'text-primary-foreground/70'
                                                                            : 'text-muted-foreground'
                                                                    }`}
                                                                >
                                                                    {formatTimeAgo(msg.createdAt)}
                                                                </p>
                                                                {isSentByMe &&
                                                                    (msg.isRead ? (
                                                                        <>
                                                                            <CheckCheck className="h-3 w-3 text-primary-foreground/70" />
                                                                            <span className="text-xs text-primary-foreground/70">
                                                                                Đã xem
                                                                            </span>
                                                                        </>
                                                                    ) : msg.isSent ? (
                                                                        <>
                                                                            <Check className="h-3 w-3 text-primary-foreground/70" />
                                                                            <span className="text-xs text-primary-foreground/70">
                                                                                Đã gửi
                                                                            </span>
                                                                        </>
                                                                    ) : null)}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                            <div ref={messagesEndRef} />
                                        </>
                                    )}
                                </CardContent>

                                <div className="border-t p-4">
                                    <div className="flex gap-2">
                                        <Textarea
                                            placeholder="Nhập tin nhắn... (Enter để gửi, Shift+Enter để xuống dòng)"
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            onKeyDown={handleKeyPress}
                                            className="min-h-20 resize-none"
                                            disabled={sendMessageMutation.isPending}
                                        />
                                        <Button
                                            onClick={handleSendMessage}
                                            disabled={!message.trim() || sendMessageMutation.isPending}
                                            size="icon"
                                            className="h-20 w-20"
                                        >
                                            {sendMessageMutation.isPending ? (
                                                <Loader2 className="h-5 w-5 animate-spin" />
                                            ) : (
                                                <Send className="h-5 w-5" />
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <CardContent className="flex-1 flex items-center justify-center">
                                <div className="text-center text-muted-foreground">
                                    <MessageSquare className="h-16 w-16 mx-auto mb-4 opacity-50" />
                                    <p className="text-lg font-medium mb-2">Chọn một cuộc trò chuyện</p>
                                    <p className="text-sm">
                                        Chọn một cuộc trò chuyện từ danh sách bên trái để bắt đầu nhắn tin
                                    </p>
                                </div>
                            </CardContent>
                        )}
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}
