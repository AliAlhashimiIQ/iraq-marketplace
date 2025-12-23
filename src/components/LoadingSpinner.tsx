import React from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { useI18n } from '../context/I18nContext';

export function LoadingSpinner({ fullScreen = false }: { fullScreen?: boolean }) {
    const { t } = useI18n();

    if (fullScreen) {
        return (
            <View className="flex-1 items-center justify-center bg-white">
                <ActivityIndicator size="large" color="#2563eb" />
                <Text className="text-secondary-500 mt-4">{t('common.loading')}</Text>
            </View>
        );
    }

    return (
        <View className="py-8 items-center">
            <ActivityIndicator size="large" color="#2563eb" />
        </View>
    );
}
