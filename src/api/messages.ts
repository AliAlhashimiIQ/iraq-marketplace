import { supabase } from '../lib/supabase';
import type { Conversation, Message } from '../types';

/**
 * Fetch all conversations for a user
 */
export async function fetchConversations(userId: string): Promise<Conversation[]> {
    const { data, error } = await supabase
        .from('conversations')
        .select(`
      *,
      listing:listings(id, title, images:listing_images(path, sort_order)),
      buyer:profiles!conversations_buyer_id_fkey(id, name),
      seller:profiles!conversations_seller_id_fkey(id, name)
    `)
        .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
        .order('last_message_at', { ascending: false });

    if (error) {
        console.error('Error fetching conversations:', error);
        throw error;
    }

    // Fetch last message for each conversation
    const conversationsWithMessages = await Promise.all(
        (data || []).map(async (conv) => {
            const { data: messages } = await supabase
                .from('messages')
                .select('*')
                .eq('conversation_id', conv.id)
                .order('created_at', { ascending: false })
                .limit(1);

            return {
                ...conv,
                last_message: messages?.[0] || null,
            };
        })
    );

    return conversationsWithMessages as Conversation[];
}

/**
 * Fetch messages for a conversation
 */
export async function fetchMessages(conversationId: string): Promise<Message[]> {
    const { data, error } = await supabase
        .from('messages')
        .select(`
      *,
      sender:profiles(id, name)
    `)
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

    if (error) {
        console.error('Error fetching messages:', error);
        throw error;
    }

    return data || [];
}

/**
 * Get or create a conversation for a listing
 */
export async function getOrCreateConversation(
    buyerId: string,
    sellerId: string,
    listingId: string
): Promise<Conversation> {
    // First try to find existing conversation
    const { data: existing } = await supabase
        .from('conversations')
        .select('*')
        .eq('buyer_id', buyerId)
        .eq('listing_id', listingId)
        .maybeSingle();

    if (existing) {
        return existing as Conversation;
    }

    // Create new conversation
    const { data, error } = await supabase
        .from('conversations')
        .insert({
            buyer_id: buyerId,
            seller_id: sellerId,
            listing_id: listingId,
        })
        .select()
        .single();

    if (error) {
        console.error('Error creating conversation:', error);
        throw error;
    }

    return data as Conversation;
}

/**
 * Send a message
 */
export async function sendMessage(
    conversationId: string,
    senderId: string,
    body: string
): Promise<Message> {
    const { data, error } = await supabase
        .from('messages')
        .insert({
            conversation_id: conversationId,
            sender_id: senderId,
            body,
        })
        .select()
        .single();

    if (error) {
        console.error('Error sending message:', error);
        throw error;
    }

    return data as Message;
}

/**
 * Mark messages as read
 */
export async function markMessagesAsRead(
    conversationId: string,
    userId: string
): Promise<void> {
    const { error } = await supabase
        .from('messages')
        .update({ read_at: new Date().toISOString() })
        .eq('conversation_id', conversationId)
        .neq('sender_id', userId)
        .is('read_at', null);

    if (error) {
        console.error('Error marking messages as read:', error);
    }
}

/**
 * Subscribe to new messages in a conversation
 */
export function subscribeToMessages(
    conversationId: string,
    onMessage: (message: Message) => void
) {
    const channel = supabase
        .channel(`messages:${conversationId}`)
        .on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'messages',
                filter: `conversation_id=eq.${conversationId}`,
            },
            (payload) => {
                onMessage(payload.new as Message);
            }
        )
        .subscribe();

    return () => {
        supabase.removeChannel(channel);
    };
}

/**
 * Get unread message count
 */
export async function getUnreadCount(userId: string): Promise<number> {
    // Get all conversations where user is a participant
    const { data: conversations } = await supabase
        .from('conversations')
        .select('id')
        .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`);

    if (!conversations?.length) return 0;

    const conversationIds = conversations.map(c => c.id);

    // Count unread messages
    const { count, error } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .in('conversation_id', conversationIds)
        .neq('sender_id', userId)
        .is('read_at', null);

    if (error) {
        console.error('Error getting unread count:', error);
        return 0;
    }

    return count || 0;
}
