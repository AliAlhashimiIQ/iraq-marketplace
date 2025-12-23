import React from 'react';
import { View, Text, Image, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '../context/I18nContext';
import { formatPrice, formatRelativeTime } from '../lib/format';
import { getImagePublicUrl } from '../api/storage';
import type { Listing } from '../types';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2; // 2 columns with padding

interface ListingCardProps {
    listing: Listing;
    onPress: () => void;
    onFavoritePress?: () => void;
    isFavorite?: boolean;
}

export function ListingCard({
    listing,
    onPress,
    onFavoritePress,
    isFavorite = false,
}: ListingCardProps) {
    const { language, isRTL } = useI18n();

    const imageUrl = listing.images?.[0]?.path
        ? getImagePublicUrl(listing.images[0].path)
        : null;

    return (
        <TouchableOpacity
            onPress={onPress}
            className="bg-white rounded-2xl shadow-sm mb-4 overflow-hidden"
            style={{ width: CARD_WIDTH }}
            activeOpacity={0.9}
        >
            {/* Image */}
            <View className="relative">
                {imageUrl ? (
                    <Image
                        source={{ uri: imageUrl }}
                        className="w-full h-32 bg-secondary-100"
                        resizeMode="cover"
                    />
                ) : (
                    <View className="w-full h-32 bg-secondary-100 items-center justify-center">
                        <Ionicons name="image-outline" size={32} color="#94a3b8" />
                    </View>
                )}

                {/* Favorite button */}
                {onFavoritePress && (
                    <TouchableOpacity
                        onPress={onFavoritePress}
                        className="absolute top-2 right-2 w-8 h-8 bg-white/90 rounded-full items-center justify-center"
                    >
                        <Ionicons
                            name={isFavorite ? 'heart' : 'heart-outline'}
                            size={18}
                            color={isFavorite ? '#ef4444' : '#64748b'}
                        />
                    </TouchableOpacity>
                )}

                {/* Condition badge */}
                {listing.condition && (
                    <View
                        className={`absolute bottom-2 ${isRTL ? 'right-2' : 'left-2'} px-2 py-1 rounded-md ${listing.condition === 'new' ? 'bg-green-500' : 'bg-orange-500'
                            }`}
                    >
                        <Text className="text-white text-xs font-medium">
                            {listing.condition === 'new'
                                ? (language === 'ar' ? 'جديد' : 'New')
                                : (language === 'ar' ? 'مستعمل' : 'Used')
                            }
                        </Text>
                    </View>
                )}
            </View>

            {/* Content */}
            <View className="p-3">
                {/* Price */}
                <Text
                    className={`text-primary-600 font-bold text-lg ${isRTL ? 'text-right' : 'text-left'}`}
                    numberOfLines={1}
                >
                    {formatPrice(listing.price, listing.currency)}
                </Text>

                {/* Title */}
                <Text
                    className={`text-secondary-800 font-medium mt-1 ${isRTL ? 'text-right' : 'text-left'}`}
                    numberOfLines={2}
                >
                    {listing.title}
                </Text>

                {/* Location & Time */}
                <View className={`flex-row items-center mt-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <Ionicons name="location-outline" size={12} color="#94a3b8" />
                    <Text className="text-secondary-500 text-xs mx-1" numberOfLines={1}>
                        {listing.city}
                    </Text>
                    <Text className="text-secondary-400">•</Text>
                    <Text className="text-secondary-500 text-xs mx-1">
                        {formatRelativeTime(listing.created_at, language)}
                    </Text>
                </View>

                {/* Negotiable badge */}
                {listing.negotiable && (
                    <View className={`mt-2 ${isRTL ? 'items-end' : 'items-start'}`}>
                        <View className="bg-primary-100 px-2 py-1 rounded">
                            <Text className="text-primary-700 text-xs">
                                {language === 'ar' ? 'قابل للتفاوض' : 'Negotiable'}
                            </Text>
                        </View>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
}
