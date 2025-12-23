import { useEffect, useState, useCallback, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    fetchConversations,
    fetchMessages,
    getOrCreateConversation,
    sendMessage,
    markMessagesAsRead,
    subscribeToMessages,
    getUnreadCount,
} from '../api/messages';
import { useAuth } from '../context/AuthContext';
import { MESSAGE_THROTTLE_MS } from '../lib/constants';
import type { Message } from '../types';

// Query keys
export const messagesKeys = {
    all: ['messages'] as const,
    conversations: (userId: string) => [...messagesKeys.all, 'conversations', userId] as const,
    messages: (conversationId: string) => [...messagesKeys.all, 'thread', conversationId] as const,
    unread: (userId: string) => [...messagesKeys.all, 'unread', userId] as const,
};

/**
 * Hook for fetching conversations
 */
export function useConversations() {
    const { user } = useAuth();

    return useQuery({
        queryKey: messagesKeys.conversations(user?.id || ''),
        queryFn: () => fetchConversations(user!.id),
        enabled: !!user?.id,
        refetchInterval: 30000, // Refresh every 30 seconds
    });
}

/**
 * Hook for fetching messages in a conversation with Realtime subscription
 */
export function useMessages(conversationId: string) {
    const { user } = useAuth();
    const queryClient = useQueryClient();

    const query = useQuery({
        queryKey: messagesKeys.messages(conversationId),
        queryFn: () => fetchMessages(conversationId),
        enabled: !!conversationId,
    });

    // Subscribe to new messages
    useEffect(() => {
        if (!conversationId) return;

        const unsubscribe = subscribeToMessages(conversationId, (newMessage) => {
            queryClient.setQueryData<Message[]>(
                messagesKeys.messages(conversationId),
                (old) => (old ? [...old, newMessage] : [newMessage])
            );

            // Mark as read if not from current user
            if (user && newMessage.sender_id !== user.id) {
                markMessagesAsRead(conversationId, user.id);
            }
        });

        return unsubscribe;
    }, [conversationId, queryClient, user]);

    // Mark messages as read when viewing
    useEffect(() => {
        if (conversationId && user) {
            markMessagesAsRead(conversationId, user.id);
        }
    }, [conversationId, user]);

    return query;
}

/**
 * Hook for sending messages with throttling
 */
export function useSendMessage(conversationId: string) {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const lastSentRef = useRef<number>(0);

    return useMutation({
        mutationFn: async (body: string) => {
            // Client-side throttle
            const now = Date.now();
            if (now - lastSentRef.current < MESSAGE_THROTTLE_MS) {
                throw new Error('Please wait before sending another message');
            }
            lastSentRef.current = now;

            return sendMessage(conversationId, user!.id, body);
        },
        onSuccess: (newMessage) => {
            // Optimistically add message
            queryClient.setQueryData<Message[]>(
                messagesKeys.messages(conversationId),
                (old) => (old ? [...old, newMessage] : [newMessage])
            );

            // Invalidate conversations to update last_message
            queryClient.invalidateQueries({
                queryKey: messagesKeys.conversations(user!.id)
            });
        },
    });
}

/**
 * Hook for creating or getting a conversation
 */
export function useStartConversation() {
    const { user } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ sellerId, listingId }: { sellerId: string; listingId: string }) =>
            getOrCreateConversation(user!.id, sellerId, listingId),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: messagesKeys.conversations(user!.id)
            });
        },
    });
}

/**
 * Hook for getting unread message count
 */
export function useUnreadCount() {
    const { user } = useAuth();

    return useQuery({
        queryKey: messagesKeys.unread(user?.id || ''),
        queryFn: () => getUnreadCount(user!.id),
        enabled: !!user?.id,
        refetchInterval: 60000, // Refresh every minute
    });
}
