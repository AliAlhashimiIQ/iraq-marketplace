import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '../context/I18nContext';

interface EmptyStateProps {
    icon?: keyof typeof Ionicons.glyphMap;
    title: string;
    description?: string;
    actionLabel?: string;
    onAction?: () => void;
}

export function EmptyState({
    icon = 'folder-open-outline',
    title,
    description,
    actionLabel,
    onAction,
}: EmptyStateProps) {
    const { isRTL } = useI18n();

    return (
        <View className="flex-1 items-center justify-center p-8">
            <Ionicons name={icon} size={64} color="#94a3b8" />
            <Text
                className={`text-xl font-semibold text-secondary-700 mt-4 ${isRTL ? 'text-right' : 'text-left'}`}
            >
                {title}
            </Text>
            {description && (
                <Text
                    className={`text-secondary-500 mt-2 text-center`}
                >
                    {description}
                </Text>
            )}
            {actionLabel && onAction && (
                <TouchableOpacity
                    onPress={onAction}
                    className="mt-6 bg-primary-600 px-6 py-3 rounded-xl"
                >
                    <Text className="text-white font-semibold">{actionLabel}</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}
