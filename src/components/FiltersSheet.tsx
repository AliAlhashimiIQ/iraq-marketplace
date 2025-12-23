import React from 'react';
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '../context/I18nContext';
import { CityPicker } from './CityPicker';
import { CategoryPicker } from './CategoryPicker';
import { Button } from './Button';
import { CONDITIONS, SORT_OPTIONS, CURRENCIES } from '../lib/constants';
import type { ListingFilters, SortOption, Condition, Currency } from '../types';

interface FiltersSheetProps {
    visible: boolean;
    onClose: () => void;
    filters: ListingFilters;
    sort: SortOption;
    onFiltersChange: (filters: ListingFilters) => void;
    onSortChange: (sort: SortOption) => void;
    onApply: () => void;
    onReset: () => void;
}

export function FiltersSheet({
    visible,
    onClose,
    filters,
    sort,
    onFiltersChange,
    onSortChange,
    onApply,
    onReset,
}: FiltersSheetProps) {
    const { language, isRTL, t } = useI18n();

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent
            onRequestClose={onClose}
        >
            <View className="flex-1 bg-black/50">
                <View className="flex-1 mt-16 bg-white rounded-t-3xl">
                    {/* Header */}
                    <View className={`flex-row items-center justify-between p-4 border-b border-secondary-100 ${isRTL ? 'flex-row-reverse' : ''
                        }`}>
                        <Text className="text-lg font-semibold text-secondary-800">
                            {t('filter.filters')}
                        </Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color="#64748b" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView className="flex-1 p-4">
                        {/* Sort */}
                        <View className="mb-6">
                            <Text className={`text-secondary-700 font-medium mb-3 ${isRTL ? 'text-right' : ''}`}>
                                {t('filter.sort')}
                            </Text>
                            <View className="flex-row flex-wrap gap-2">
                                {SORT_OPTIONS.map((option) => (
                                    <TouchableOpacity
                                        key={option.value}
                                        onPress={() => onSortChange(option.value)}
                                        className={`px-4 py-2 rounded-full border ${sort === option.value
                                                ? 'bg-primary-600 border-primary-600'
                                                : 'bg-white border-secondary-200'
                                            }`}
                                    >
                                        <Text
                                            className={sort === option.value ? 'text-white' : 'text-secondary-700'}
                                        >
                                            {language === 'ar' ? option.label_ar : option.label_en}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {/* Category */}
                        <View className="mb-6">
                            <Text className={`text-secondary-700 font-medium mb-3 ${isRTL ? 'text-right' : ''}`}>
                                {t('listing.category')}
                            </Text>
                            <CategoryPicker
                                value={filters.category_id}
                                onChange={(id) => onFiltersChange({ ...filters, category_id: id })}
                            />
                        </View>

                        {/* City */}
                        <View className="mb-6">
                            <Text className={`text-secondary-700 font-medium mb-3 ${isRTL ? 'text-right' : ''}`}>
                                {t('listing.city')}
                            </Text>
                            <CityPicker
                                value={filters.city}
                                onChange={(city) => onFiltersChange({ ...filters, city })}
                            />
                        </View>

                        {/* Condition */}
                        <View className="mb-6">
                            <Text className={`text-secondary-700 font-medium mb-3 ${isRTL ? 'text-right' : ''}`}>
                                {t('listing.condition')}
                            </Text>
                            <View className="flex-row gap-2">
                                <TouchableOpacity
                                    onPress={() => onFiltersChange({ ...filters, condition: undefined })}
                                    className={`flex-1 py-3 rounded-xl border ${!filters.condition
                                            ? 'bg-primary-600 border-primary-600'
                                            : 'bg-white border-secondary-200'
                                        }`}
                                >
                                    <Text className={`text-center ${!filters.condition ? 'text-white' : 'text-secondary-700'}`}>
                                        {t('filter.allConditions')}
                                    </Text>
                                </TouchableOpacity>
                                {CONDITIONS.map((cond) => (
                                    <TouchableOpacity
                                        key={cond.value}
                                        onPress={() => onFiltersChange({ ...filters, condition: cond.value as Condition })}
                                        className={`flex-1 py-3 rounded-xl border ${filters.condition === cond.value
                                                ? 'bg-primary-600 border-primary-600'
                                                : 'bg-white border-secondary-200'
                                            }`}
                                    >
                                        <Text
                                            className={`text-center ${filters.condition === cond.value ? 'text-white' : 'text-secondary-700'
                                                }`}
                                        >
                                            {language === 'ar' ? cond.label_ar : cond.label_en}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {/* Currency */}
                        <View className="mb-6">
                            <Text className={`text-secondary-700 font-medium mb-3 ${isRTL ? 'text-right' : ''}`}>
                                {t('listing.currency')}
                            </Text>
                            <View className="flex-row gap-2">
                                {CURRENCIES.map((curr) => (
                                    <TouchableOpacity
                                        key={curr.value}
                                        onPress={() => onFiltersChange({ ...filters, currency: curr.value as Currency })}
                                        className={`flex-1 py-3 rounded-xl border ${filters.currency === curr.value
                                                ? 'bg-primary-600 border-primary-600'
                                                : 'bg-white border-secondary-200'
                                            }`}
                                    >
                                        <Text
                                            className={`text-center ${filters.currency === curr.value ? 'text-white' : 'text-secondary-700'
                                                }`}
                                        >
                                            {curr.symbol}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </ScrollView>

                    {/* Footer buttons */}
                    <View className={`flex-row gap-3 p-4 border-t border-secondary-100 ${isRTL ? 'flex-row-reverse' : ''}`}>
                        <View className="flex-1">
                            <Button
                                title={t('filter.reset')}
                                onPress={onReset}
                                variant="outline"
                                fullWidth
                            />
                        </View>
                        <View className="flex-1">
                            <Button
                                title={t('filter.apply')}
                                onPress={() => {
                                    onApply();
                                    onClose();
                                }}
                                fullWidth
                            />
                        </View>
                    </View>
                </View>
            </View>
        </Modal>
    );
}
