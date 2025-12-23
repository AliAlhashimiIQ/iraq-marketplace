import React, { useState } from 'react';
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    FlatList,
    TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '../context/I18nContext';
import { CITIES } from '../lib/constants';

interface CityPickerProps {
    value?: string;
    onChange: (city: string) => void;
    placeholder?: string;
}

export function CityPicker({ value, onChange, placeholder }: CityPickerProps) {
    const { language, isRTL, t } = useI18n();
    const [visible, setVisible] = useState(false);
    const [search, setSearch] = useState('');

    const filteredCities = CITIES.filter((city) => {
        const name = language === 'ar' ? city.name_ar : city.name_en;
        return name.toLowerCase().includes(search.toLowerCase());
    });

    const selectedCity = CITIES.find((c) => c.id === value);
    const displayName = selectedCity
        ? (language === 'ar' ? selectedCity.name_ar : selectedCity.name_en)
        : (placeholder || t('filter.allCities'));

    return (
        <>
            <TouchableOpacity
                onPress={() => setVisible(true)}
                className={`bg-secondary-100 border border-secondary-200 rounded-xl px-4 py-3 flex-row items-center ${isRTL ? 'flex-row-reverse' : ''
                    }`}
            >
                <Ionicons name="location-outline" size={20} color="#64748b" />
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
                                {t('listing.city')}
                            </Text>
                            <TouchableOpacity onPress={() => setVisible(false)}>
                                <Ionicons name="close" size={24} color="#64748b" />
                            </TouchableOpacity>
                        </View>

                        {/* Search */}
                        <View className="px-4 py-2">
                            <TextInput
                                value={search}
                                onChangeText={setSearch}
                                placeholder={t('filter.search')}
                                className={`bg-secondary-100 rounded-xl px-4 py-3 ${isRTL ? 'text-right' : ''}`}
                                placeholderTextColor="#94a3b8"
                            />
                        </View>

                        {/* City list */}
                        <FlatList
                            data={filteredCities}
                            keyExtractor={(item) => item.id}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    onPress={() => {
                                        onChange(item.id);
                                        setVisible(false);
                                    }}
                                    className={`px-4 py-4 border-b border-secondary-50 flex-row items-center ${isRTL ? 'flex-row-reverse' : ''
                                        }`}
                                >
                                    <Ionicons
                                        name={value === item.id ? 'radio-button-on' : 'radio-button-off'}
                                        size={20}
                                        color={value === item.id ? '#2563eb' : '#94a3b8'}
                                    />
                                    <Text
                                        className={`text-secondary-700 ${isRTL ? 'mr-3' : 'ml-3'} ${value === item.id ? 'font-semibold text-primary-600' : ''
                                            }`}
                                    >
                                        {language === 'ar' ? item.name_ar : item.name_en}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </View>
            </Modal>
        </>
    );
}
