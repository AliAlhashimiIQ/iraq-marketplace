import React, { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Alert,
    Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '../../context/I18nContext';
import { useAuth } from '../../context/AuthContext';
import { useListing, useBumpListing, useDeleteListing } from '../../hooks/useListings';
import { useToggleFavorite, useIsFavorite } from '../../hooks/useFavorites';
import { useStartConversation } from '../../hooks/useMessages';
import { formatPrice, formatRelativeTime, formatDate } from '../../lib/format';
import {
    ImageCarousel,
    SellerCard,
    LoadingSpinner,
    ErrorState,
    Button,
} from '../../components';
import { ReportModal } from './ReportModal';

interface ListingDetailScreenProps {
    route: any;
    navigation: any;
}

export function ListingDetailScreen({ route, navigation }: ListingDetailScreenProps) {
    const { id } = route.params;
    const { t, language, isRTL } = useI18n();
    const { user } = useAuth();
    const [reportVisible, setReportVisible] = useState(false);

    const { data: listing, isLoading, isError, refetch } = useListing(id);
    const isFavorite = useIsFavorite(id);
    const toggleFavorite = useToggleFavorite();
    const startConversation = useStartConversation();
    const bumpListing = useBumpListing();
    const deleteListing = useDeleteListing();

    const isOwner = user?.id === listing?.user_id;

    const handleFavorite = () => {
        if (!user) {
            Alert.alert(
                isRTL ? 'تسجيل الدخول مطلوب' : 'Login Required',
                isRTL ? 'يرجى تسجيل الدخول لحفظ الإعلانات' : 'Please login to save listings'
            );
            return;
        }
        toggleFavorite.mutate(id);
    };

    const handleChat = async () => {
        if (!user) {
            Alert.alert(
                isRTL ? 'تسجيل الدخول مطلوب' : 'Login Required',
                isRTL ? 'يرجى تسجيل الدخول للمحادثة' : 'Please login to start a conversation'
            );
            return;
        }
        if (!listing) return;

        try {
            const conversation = await startConversation.mutateAsync({
                sellerId: listing.user_id,
                listingId: listing.id,
            });
            navigation.navigate('Messages', {
                screen: 'ChatThread',
                params: { conversationId: conversation.id },
            });
        } catch (error) {
            console.error('Error starting conversation:', error);
        }
    };

    const handleShare = async () => {
        if (!listing) return;
        try {
            await Share.share({
                message: `${listing.title} - ${formatPrice(listing.price, listing.currency)}`,
            });
        } catch (error) {
            console.error('Error sharing:', error);
        }
    };

    const handleBump = async () => {
        const result = await bumpListing.mutateAsync(id);
        if (result.success) {
            Alert.alert(t('common.success'), t('listing.bumpSuccess'));
        } else {
            Alert.alert(t('listing.bumpLimit'), result.message);
        }
    };

    const handleEdit = () => {
        navigation.navigate('EditListing', { id });
    };

    const handleDelete = () => {
        Alert.alert(
            t('listing.delete'),
            isRTL ? 'هل أنت متأكد من حذف هذا الإعلان؟' : 'Are you sure you want to delete this listing?',
            [
                { text: t('common.cancel'), style: 'cancel' },
                {
                    text: t('common.delete'),
                    style: 'destructive',
                    onPress: async () => {
                        await deleteListing.mutateAsync(id);
                        navigation.goBack();
                    },
                },
            ]
        );
    };

    if (isLoading) {
        return <LoadingSpinner fullScreen />;
    }

    if (isError || !listing) {
        return <ErrorState onRetry={refetch} />;
    }

    return (
        <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                {/* Image Carousel */}
                <ImageCarousel images={listing.images || []} />

                {/* Action buttons bar */}
                <View className={`flex-row items-center justify-around py-3 border-b border-secondary-100 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <TouchableOpacity
                        onPress={handleFavorite}
                        className="items-center"
                    >
                        <Ionicons
                            name={isFavorite ? 'heart' : 'heart-outline'}
                            size={24}
                            color={isFavorite ? '#ef4444' : '#64748b'}
                        />
                        <Text className="text-xs text-secondary-600 mt-1">
                            {isFavorite ? t('listing.unfavorite') : t('listing.favorite')}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={handleShare}
                        className="items-center"
                    >
                        <Ionicons name="share-outline" size={24} color="#64748b" />
                        <Text className="text-xs text-secondary-600 mt-1">{t('listing.share')}</Text>
                    </TouchableOpacity>

                    {!isOwner && (
                        <TouchableOpacity
                            onPress={() => setReportVisible(true)}
                            className="items-center"
                        >
                            <Ionicons name="flag-outline" size={24} color="#64748b" />
                            <Text className="text-xs text-secondary-600 mt-1">{t('listing.report')}</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Content */}
                <View className="p-4">
                    {/* Price */}
                    <Text className={`text-2xl font-bold text-primary-600 ${isRTL ? 'text-right' : ''}`}>
                        {formatPrice(listing.price, listing.currency)}
                    </Text>

                    {/* Title */}
                    <Text className={`text-xl font-semibold text-secondary-800 mt-2 ${isRTL ? 'text-right' : ''}`}>
                        {listing.title}
                    </Text>

                    {/* Meta info */}
                    <View className={`flex-row flex-wrap gap-3 mt-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                        {/* Location */}
                        <View className={`flex-row items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
                            <Ionicons name="location-outline" size={16} color="#64748b" />
                            <Text className={`text-secondary-600 ${isRTL ? 'mr-1' : 'ml-1'}`}>
                                {listing.city}
                                {listing.neighborhood ? `, ${listing.neighborhood}` : ''}
                            </Text>
                        </View>

                        {/* Time */}
                        <View className={`flex-row items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
                            <Ionicons name="time-outline" size={16} color="#64748b" />
                            <Text className={`text-secondary-600 ${isRTL ? 'mr-1' : 'ml-1'}`}>
                                {formatRelativeTime(listing.created_at, language)}
                            </Text>
                        </View>
                    </View>

                    {/* Badges */}
                    <View className={`flex-row flex-wrap gap-2 mt-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                        {listing.condition && (
                            <View className={`px-3 py-1 rounded-full ${listing.condition === 'new' ? 'bg-green-100' : 'bg-orange-100'
                                }`}>
                                <Text className={listing.condition === 'new' ? 'text-green-700' : 'text-orange-700'}>
                                    {listing.condition === 'new' ? t('listing.new') : t('listing.used')}
                                </Text>
                            </View>
                        )}

                        {listing.negotiable && (
                            <View className="px-3 py-1 rounded-full bg-primary-100">
                                <Text className="text-primary-700">{t('listing.negotiable')}</Text>
                            </View>
                        )}

                        {listing.category && (
                            <View className="px-3 py-1 rounded-full bg-secondary-100">
                                <Text className="text-secondary-700">
                                    {language === 'ar' ? listing.category.name_ar : listing.category.name_en}
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Description */}
                    {listing.description && (
                        <View className="mt-6">
                            <Text className={`text-lg font-semibold text-secondary-800 mb-2 ${isRTL ? 'text-right' : ''}`}>
                                {t('listing.description')}
                            </Text>
                            <Text className={`text-secondary-600 leading-6 ${isRTL ? 'text-right' : ''}`}>
                                {listing.description}
                            </Text>
                        </View>
                    )}

                    {/* Seller Card */}
                    {listing.profile && (
                        <View className="mt-6">
                            <Text className={`text-lg font-semibold text-secondary-800 mb-3 ${isRTL ? 'text-right' : ''}`}>
                                {t('listing.seller')}
                            </Text>
                            <SellerCard
                                seller={listing.profile}
                                showPhone={!!listing.contact_phone}
                                phone={listing.contact_phone}
                                onChatPress={listing.contact_chat && !isOwner ? handleChat : undefined}
                            />
                        </View>
                    )}

                    {/* Owner actions */}
                    {isOwner && (
                        <View className="mt-6 gap-3">
                            <Button
                                title={t('listing.bump')}
                                onPress={handleBump}
                                loading={bumpListing.isPending}
                                icon={<Ionicons name="arrow-up" size={18} color="#fff" />}
                                fullWidth
                            />
                            <Button
                                title={t('listing.edit')}
                                onPress={handleEdit}
                                variant="secondary"
                                icon={<Ionicons name="create-outline" size={18} color="#fff" />}
                                fullWidth
                            />
                            <Button
                                title={t('listing.delete')}
                                onPress={handleDelete}
                                variant="danger"
                                loading={deleteListing.isPending}
                                icon={<Ionicons name="trash-outline" size={18} color="#fff" />}
                                fullWidth
                            />
                        </View>
                    )}
                </View>
            </ScrollView>

            {/* Report Modal */}
            <ReportModal
                visible={reportVisible}
                onClose={() => setReportVisible(false)}
                listingId={id}
            />
        </SafeAreaView>
    );
}
