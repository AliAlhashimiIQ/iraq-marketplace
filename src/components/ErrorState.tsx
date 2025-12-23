import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '../context/I18nContext';

interface ErrorStateProps {
    message?: string;
    onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
    const { t, isRTL } = useI18n();

    return (
        <View className="flex-1 items-center justify-center p-8">
            <Ionicons name="alert-circle-outline" size={64} color="#ef4444" />
            <Text
                className={`text-lg font-semibold text-secondary-700 mt-4 ${isRTL ? 'text-right' : 'text-center'}`}
            >
                {message || t('common.error')}
            </Text>
            {onRetry && (
                <TouchableOpacity
                    onPress={onRetry}
                    className="mt-6 bg-primary-600 px-6 py-3 rounded-xl"
                >
                    <Text className="text-white font-semibold">{t('common.retry')}</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}
