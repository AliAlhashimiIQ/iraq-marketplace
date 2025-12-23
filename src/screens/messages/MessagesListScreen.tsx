import React from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '../../context/I18nContext';
import { useAuth } from '../../context/AuthContext';
import { useConversations } from '../../hooks/useMessages';
import { formatRelativeTime, truncateText } from '../../lib/format';
import { getImagePublicUrl } from '../../api/storage';
import { LoadingSpinner, EmptyState, ErrorState } from '../../components';
import type { Conversation } from '../../types';

export function MessagesListScreen({ navigation }: { navigation: any }) {
    const { t, language, isRTL } = useI18n();
    const { user } = useAuth();
    const { data: conversations = [], isLoading, isError, refetch } = useConversations();

    const handleConversationPress = (conversation: Conversation) => {
        navigation.navigate('ChatThread', { conversationId: conversation.id });
    };

    if (isLoading) return <LoadingSpinner fullScreen />;
    if (isError) return <ErrorState onRetry={refetch} />;

    const renderConversation = ({ item }: { item: Conversation }) => {
        const otherUser = user?.id === item.buyer_id ? item.seller : item.buyer;
        const listingImage = item.listing?.images?.[0]?.path;

        return (
            <TouchableOpacity
                onPress={() => handleConversationPress(item)}
                className={`flex-row items-center p-4 bg-white border-b border-secondary-100 ${isRTL ? 'flex-row-reverse' : ''}`}
            >
                {/* Listing image */}
                <View className="w-14 h-14 rounded-xl bg-secondary-100 overflow-hidden">
                    {listingImage ? (
                        <Image source={{ uri: getImagePublicUrl(listingImage) }} className="w-full h-full" />
                    ) : (
                        <View className="w-full h-full items-center justify-center">
                            <Ionicons name="image-outline" size={24} color="#94a3b8" />
                        </View>
                    )}
                </View>

                {/* Content */}
                <View className={`flex-1 ${isRTL ? 'mr-3 items-end' : 'ml-3'}`}>
                    <Text className="font-semibold text-secondary-800">{otherUser?.name || 'Unknown'}</Text>
                    <Text className="text-secondary-600 text-sm" numberOfLines={1}>
                        {item.listing?.title || 'Listing'}
                    </Text>
                    {item.last_message && (
                        <Text className="text-secondary-400 text-sm mt-1" numberOfLines={1}>
                            {truncateText(item.last_message.body, 40)}
                        </Text>
                    )}
                </View>

                {/* Time */}
                <Text className="text-secondary-400 text-xs">
                    {formatRelativeTime(item.last_message_at, language)}
                </Text>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView className="flex-1 bg-secondary-50" edges={['top']}>
            <View className="bg-white px-4 py-3 border-b border-secondary-100">
                <Text className={`text-2xl font-bold text-secondary-800 ${isRTL ? 'text-right' : ''}`}>
                    {t('message.conversations')}
                </Text>
            </View>

            {conversations.length === 0 ? (
                <EmptyState icon="chatbubbles-outline" title={t('message.noConversations')} />
            ) : (
                <FlatList
                    data={conversations}
                    renderItem={renderConversation}
                    keyExtractor={(item) => item.id}
                    refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} />}
                />
            )}
        </SafeAreaView>
    );
}
