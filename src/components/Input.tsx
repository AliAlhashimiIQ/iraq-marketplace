import React from 'react';
import { View, Text, TextInput, TextInputProps } from 'react-native';
import { useI18n } from '../context/I18nContext';

interface InputProps extends TextInputProps {
    label?: string;
    error?: string;
    required?: boolean;
}

export function Input({
    label,
    error,
    required = false,
    ...props
}: InputProps) {
    const { isRTL } = useI18n();

    return (
        <View className="mb-4">
            {label && (
                <Text
                    className={`text-secondary-700 font-medium mb-2 ${isRTL ? 'text-right' : 'text-left'}`}
                >
                    {label}
                    {required && <Text className="text-red-500"> *</Text>}
                </Text>
            )}
            <TextInput
                className={`
          bg-secondary-100 
          border border-secondary-200 
          rounded-xl 
          px-4 py-3 
          text-secondary-900
          ${isRTL ? 'text-right' : 'text-left'}
          ${error ? 'border-red-500' : ''}
        `}
                placeholderTextColor="#94a3b8"
                textAlign={isRTL ? 'right' : 'left'}
                {...props}
            />
            {error && (
                <Text
                    className={`text-red-500 text-sm mt-1 ${isRTL ? 'text-right' : 'text-left'}`}
                >
                    {error}
                </Text>
            )}
        </View>
    );
}
