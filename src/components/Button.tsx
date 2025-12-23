import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, View } from 'react-native';

interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    loading?: boolean;
    disabled?: boolean;
    fullWidth?: boolean;
    icon?: React.ReactNode;
}

export function Button({
    title,
    onPress,
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    fullWidth = false,
    icon,
}: ButtonProps) {
    const baseClasses = 'rounded-xl flex-row items-center justify-center';

    const variantClasses = {
        primary: 'bg-primary-600',
        secondary: 'bg-secondary-600',
        outline: 'border-2 border-primary-600 bg-transparent',
        danger: 'bg-red-600',
    };

    const sizeClasses = {
        sm: 'py-2 px-4',
        md: 'py-3 px-6',
        lg: 'py-4 px-8',
    };

    const textVariantClasses = {
        primary: 'text-white',
        secondary: 'text-white',
        outline: 'text-primary-600',
        danger: 'text-white',
    };

    const textSizeClasses = {
        sm: 'text-sm',
        md: 'text-base',
        lg: 'text-lg',
    };

    const isDisabled = disabled || loading;

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={isDisabled}
            className={`
        ${baseClasses}
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${fullWidth ? 'w-full' : ''}
        ${isDisabled ? 'opacity-50' : ''}
      `}
            activeOpacity={0.8}
        >
            {loading ? (
                <ActivityIndicator
                    color={variant === 'outline' ? '#2563eb' : '#fff'}
                    size="small"
                />
            ) : (
                <View className="flex-row items-center gap-2">
                    {icon}
                    <Text
                        className={`
              font-semibold
              ${textVariantClasses[variant]}
              ${textSizeClasses[size]}
            `}
                    >
                        {title}
                    </Text>
                </View>
            )}
        </TouchableOpacity>
    );
}
