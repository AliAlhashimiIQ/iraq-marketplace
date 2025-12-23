import React from 'react';
import { View, Text, TouchableOpacity, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '../context/I18nContext';
import { formatPhoneNumber } from '../lib/format';
import type { Profile } from '../types';

interface SellerCardProps {
    seller: Profile;
    showPhone?: boolean;
    phone?: string | null;
    onChatPress?: () => void;
}

export function SellerCard({
    seller,
    showPhone = false,
    phone,
    onChatPress,
}: SellerCardProps) {
    const { t, isRTL } = useI18n();

    const handleCall = () => {
        if (phone) {
            Linking.openURL(`tel:${phone}`);
        }
    };

    return (
        <View className="bg-white rounded-2xl p-4 shadow-sm">
            <View className={`flex-row items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
                {/* Avatar */}
                <View className="w-14 h-14 bg-primary-100 rounded-full items-center justify-center">
                    <Ionicons name="person" size={28} color="#2563eb" />
                </View>

                {/* Info */}
                <View className={`flex-1 ${isRTL ? 'mr-4 items-end' : 'ml-4'}`}>
                    <Text className="text-lg font-semibold text-secondary-800">
                        {seller.name}
                    </Text>
                    {seller.city && (
                        <View className={`flex-row items-center mt-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
                            <Ionicons name="location-outline" size={14} color="#64748b" />
                            <Text className={`text-secondary-500 ${isRTL ? 'mr-1' : 'ml-1'}`}>
                                {seller.city}
                            </Text>
                        </View>
                    )}
                </View>
            </View>

            {/* Action buttons */}
            <View className={`flex-row mt-4 gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                {onChatPress && (
                    <TouchableOpacity
                        onPress={onChatPress}
                        className="flex-1 bg-primary-600 py-3 rounded-xl flex-row items-center justify-center"
                    >
                        <Ionicons name="chatbubble-outline" size={20} color="#fff" />
                        <Text className="text-white font-semibold mx-2">{t('listing.chat')}</Text>
                    </TouchableOpacity>
                )}

                {showPhone && phone && (
                    <TouchableOpacity
                        onPress={handleCall}
                        className="flex-1 bg-green-600 py-3 rounded-xl flex-row items-center justify-center"
                    >
                        <Ionicons name="call-outline" size={20} color="#fff" />
                        <Text className="text-white font-semibold mx-2">{t('listing.call')}</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Phone number display */}
            {showPhone && phone && (
                <View className={`mt-3 ${isRTL ? 'items-end' : 'items-start'}`}>
                    <Text className="text-secondary-600">{formatPhoneNumber(phone)}</Text>
                </View>
            )}
        </View>
    );
}
