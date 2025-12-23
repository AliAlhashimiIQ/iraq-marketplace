import React, { useState } from 'react';
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '../context/I18nContext';
import { useCategories } from '../hooks/useListings';
import type { Category } from '../types';

interface CategoryPickerProps {
    value?: number;
    onChange: (categoryId: number) => void;
    placeholder?: string;
}

export function CategoryPicker({ value, onChange, placeholder }: CategoryPickerProps) {
    const { language, isRTL, t } = useI18n();
    const { data: categories = [] } = useCategories();
    const [visible, setVisible] = useState(false);

    // Get parent categories only
    const parentCategories = categories.filter((c) => !c.parent_id);

    const selectedCategory = categories.find((c) => c.id === value);
    const displayName = selectedCategory
        ? (language === 'ar' ? selectedCategory.name_ar : selectedCategory.name_en)
        : (placeholder || t('filter.allCategories'));

    const renderCategory = (category: Category, isChild = false) => (
        <TouchableOpacity
            key={category.id}
            onPress={() => {
                onChange(category.id);
                setVisible(false);
            }}
            className={`px-4 py-4 border-b border-secondary-50 flex-row items-center ${isRTL ? 'flex-row-reverse' : ''
                } ${isChild ? (isRTL ? 'pr-8' : 'pl-8') : ''}`}
        >
            <Ionicons
                name={value === category.id ? 'radio-button-on' : 'radio-button-off'}
                size={20}
                color={value === category.id ? '#2563eb' : '#94a3b8'}
            />
            <Text
                className={`text-secondary-700 ${isRTL ? 'mr-3' : 'ml-3'} ${value === category.id ? 'font-semibold text-primary-600' : ''
                    }`}
            >
                {language === 'ar' ? category.name_ar : category.name_en}
            </Text>
        </TouchableOpacity>
    );

    const getChildren = (parentId: number) =>
        categories.filter((c) => c.parent_id === parentId);

    return (
        <>
            <TouchableOpacity
                onPress={() => setVisible(true)}
                className={`bg-secondary-100 border border-secondary-200 rounded-xl px-4 py-3 flex-row items-center ${isRTL ? 'flex-row-reverse' : ''
                    }`}
            >
                <Ionicons name="grid-outline" size={20} color="#64748b" />
                <Text
                    className={`flex-1 text-secondary-700 ${isRTL ? 'mr-2 text-right' : 'ml-2'}`}
                >
                    {displayName}
                </Text>
                <Ionicons name="chevron-down" size={20} color="#64748b" />
            </TouchableOpacity>

            <Modal
                visible={visible}
                animationType="slide"
                transparent
                onRequestClose={() => setVisible(false)}
            >
                <View className="flex-1 bg-black/50">
                    <View className="flex-1 mt-24 bg-white rounded-t-3xl">
                        {/* Header */}
                        <View className={`flex-row items-center justify-between p-4 border-b border-secondary-100 ${isRTL ? 'flex-row-reverse' : ''
                            }`}>
                            <Text className="text-lg font-semibold text-secondary-800">
                                {t('listing.category')}
                            </Text>
                            <TouchableOpacity onPress={() => setVisible(false)}>
                                <Ionicons name="close" size={24} color="#64748b" />
                            </TouchableOpacity>
                        </View>

                        {/* Category list */}
                        <FlatList
                            data={parentCategories}
                            keyExtractor={(item) => item.id.toString()}
                            renderItem={({ item }) => (
                                <View>
                                    {renderCategory(item)}
                                    {getChildren(item.id).map((child) => renderCategory(child, true))}
                                </View>
                            )}
                        />
                    </View>
                </View>
            </Modal>
        </>
    );
}
