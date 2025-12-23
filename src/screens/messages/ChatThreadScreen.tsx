import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    FlatList,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '../../context/I18nContext';
import { useAuth } from '../../context/AuthContext';
import { useMessages, useSendMessage } from '../../hooks/useMessages';
import { formatRelativeTime } from '../../lib/format';
import { LoadingSpinner, ErrorState } from '../../components';
import type { Message } from '../../types';

export function ChatThreadScreen({ route }: { route: any }) {
    const { conversationId } = route.params;
    const { t, language, isRTL } = useI18n();
    const { user } = useAuth();
    const [message, setMessage] = useState('');
    const flatListRef = useRef<FlatList>(null);

    const { data: messages = [], isLoading, isError, refetch } = useMessages(conversationId);
    const sendMessage = useSendMessage(conversationId);

    useEffect(() => {
        // Scroll to bottom when new messages arrive
        if (messages.length > 0) {
            setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
        }
    }, [messages.length]);

    const handleSend = async () => {
        if (!message.trim()) return;
        try {
            await sendMessage.mutateAsync(message.trim());
            setMessage('');
        } catch (error) {
            // Error handled by mutation
        }
    };

    const renderMessage = ({ item }: { item: Message }) => {
        const isOwnMessage = item.sender_id === user?.id;

        return (
            <View className={`px-4 py-1 ${isOwnMessage ? (isRTL ? 'items-start' : 'items-end') : (isRTL ? 'items-end' : 'items-start')}`}>
                <View
                    className={`max-w-[80%] px-4 py-2 rounded-2xl ${isOwnMessage ? 'bg-primary-600' : 'bg-secondary-100'
                        }`}
                >
                    <Text className={isOwnMessage ? 'text-white' : 'text-secondary-800'}>
                        {item.body}
                    </Text>
                    <Text className={`text-xs mt-1 ${isOwnMessage ? 'text-primary-200' : 'text-secondary-400'}`}>
                        {formatRelativeTime(item.created_at, language)}
                    </Text>
                </View>
            </View>
        );
    };

    if (isLoading) return <LoadingSpinner fullScreen />;
    if (isError) return <ErrorState onRetry={refetch} />;

    return (
        <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
                keyboardVerticalOffset={90}
            >
                {/* Messages list */}
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    renderItem={renderMessage}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={{ paddingVertical: 16 }}
                    onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
                />

                {/* Input */}
                <View className={`flex-row items-center p-4 border-t border-secondary-100 gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <TextInput
                        value={message}
                        onChangeText={setMessage}
                        placeholder={t('message.typeMessage')}
                        className={`flex-1 bg-secondary-100 rounded-full px-4 py-3 ${isRTL ? 'text-right' : ''}`}
                        placeholderTextColor="#94a3b8"
                        multiline
                        maxLength={1000}
                    />
                    <TouchableOpacity
                        onPress={handleSend}
                        disabled={!message.trim() || sendMessage.isPending}
                        className={`w-12 h-12 rounded-full items-center justify-center ${message.trim() ? 'bg-primary-600' : 'bg-secondary-200'
                            }`}
                    >
                        <Ionicons name="send" size={20} color={message.trim() ? '#fff' : '#94a3b8'} />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
