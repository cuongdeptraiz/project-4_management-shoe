import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { messageService } from '@/services/Messageservice';
import { Message, Conversation } from '@/types';
import { useSocket } from '@/providers/SocketProvider';
import { useEffect } from 'react';
import { useAuth } from '@/providers';

// Get conversations with realtime updates
export function useChatConversations() {
    const queryClient = useQueryClient();
    const { onNewMessage } = useSocket();
    const { user } = useAuth();

    const query = useQuery({
        queryKey: ['chat', 'conversations'],
        queryFn: () => messageService.getConversations(),
        enabled: !!user,
        refetchInterval: 5000, 
    });

    useEffect(() => {
        const cleanup = onNewMessage((data: any) => {
            queryClient.invalidateQueries({ queryKey: ['chat', 'conversations'] });
        });
        return cleanup;
    }, [onNewMessage, queryClient]);

    return query;
}

// Get conversation with specific user
export function useChatConversation(userId: string) {
    const queryClient = useQueryClient();
    const { onNewMessage } = useSocket();

    const query = useQuery({
        queryKey: ['chat', 'conversation', userId],
        queryFn: () => messageService.getConversation(userId),
        enabled: !!userId,
        refetchInterval: 3000, // Poll every 3 seconds
    });

    useEffect(() => {
        const cleanup = onNewMessage((data: any) => {
            // Invalidate conversation when new message arrives
            if (data.senderId === userId || data.receiverId === userId) {
                queryClient.invalidateQueries({ queryKey: ['chat', 'conversation', userId] });
            }
        });
        return cleanup;
    }, [onNewMessage, queryClient, userId]);

    return query;
}

// Send message with optimistic update
export function useSendChatMessage(receiverId: string) {
    const queryClient = useQueryClient();
    const { sendMessage: socketSendMessage } = useSocket();

    return useMutation({
        mutationFn: (content: string) => messageService.sendMessage({ receiverId, content }),
        onMutate: async (content) => {
            // Cancel outgoing refetches
            await queryClient.cancelQueries({ queryKey: ['chat', 'conversation', receiverId] });

            // Snapshot previous value
            const previousConversation = queryClient.getQueryData(['chat', 'conversation', receiverId]);

            // Optimistically update
            queryClient.setQueryData(['chat', 'conversation', receiverId], (old: any) => {
                if (!old?.data) return old;
                return {
                    ...old,
                    data: {
                        ...old.data,
                        messages: [
                            ...old.data.messages,
                            {
                                id: 'temp-' + Date.now(),
                                content,
                                senderId: 'current-user',
                                receiverId,
                                createdAt: new Date().toISOString(),
                                isRead: false,
                                isSent: true,
                                readAt: null,
                            },
                        ],
                    },
                };
            });

            // Send via socket for realtime
            socketSendMessage(receiverId, content);

            return { previousConversation };
        },
        onError: (err, content, context) => {
            // Rollback on error
            if (context?.previousConversation) {
                queryClient.setQueryData(['chat', 'conversation', receiverId], context.previousConversation);
            }
        },
        onSuccess: () => {
            // Refetch to get real data
            queryClient.invalidateQueries({ queryKey: ['chat', 'conversation', receiverId] });
            queryClient.invalidateQueries({ queryKey: ['chat', 'conversations'] });
        },
    });
}

// Mark conversation as read
export function useMarkConversationRead(userId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => messageService.markConversationAsRead(userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['chat', 'conversations'] });
            queryClient.invalidateQueries({ queryKey: ['chat', 'conversation', userId] });
        },
    });
}
