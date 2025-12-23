import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '../../context/I18nContext';
import { useAuth } from '../../context/AuthContext';
import { CITIES } from '../../lib/constants';
import { Button } from '../../components';

export function AccountScreen({ navigation }: { navigation: any }) {
    const { t, language, isRTL, setLanguage } = useI18n();
    const { user, profile, signOut } = useAuth();

    const handleSignOut = () => {
        Alert.alert(
            t('auth.logout'),
            isRTL ? 'هل أنت متأكد من تسجيل الخروج؟' : 'Are you sure you want to logout?',
            [
                { text: t('common.cancel'), style: 'cancel' },
                { text: t('auth.logout'), style: 'destructive', onPress: signOut },
            ]
        );
    };

    const handleLanguageToggle = () => {
        const newLang = language === 'ar' ? 'en' : 'ar';
        setLanguage(newLang);
        Alert.alert(
            newLang === 'ar' ? 'تم تغيير اللغة' : 'Language Changed',
            newLang === 'ar' ? 'يرجى إعادة تشغيل التطبيق لتطبيق التغييرات بالكامل' : 'Please restart the app for full RTL changes'
        );
    };

    const cityName = profile?.city
        ? CITIES.find(c => c.id === profile.city)?.[language === 'ar' ? 'name_ar' : 'name_en'] || profile.city
        : null;

    const MenuItem = ({ icon, title, onPress, danger = false }: any) => (
        <TouchableOpacity
            onPress={onPress}
            className={`flex-row items-center py-4 px-4 border-b border-secondary-100 ${isRTL ? 'flex-row-reverse' : ''}`}
        >
            <View className={`w-10 h-10 rounded-full items-center justify-center ${danger ? 'bg-red-100' : 'bg-primary-100'}`}>
                <Ionicons name={icon} size={20} color={danger ? '#ef4444' : '#2563eb'} />
            </View>
            <Text className={`flex-1 text-secondary-800 ${isRTL ? 'mr-3 text-right' : 'ml-3'} ${danger ? 'text-red-600' : ''}`}>
                {title}
            </Text>
            <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={20} color="#94a3b8" />
        </TouchableOpacity>
    );

    return (
        <SafeAreaView className="flex-1 bg-secondary-50" edges={['top']}>
            <ScrollView className="flex-1">
                {/* Header */}
                <View className="bg-white p-6 border-b border-secondary-100">
                    <View className={`flex-row items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
                        <View className="w-16 h-16 bg-primary-100 rounded-full items-center justify-center">
                            <Ionicons name="person" size={32} color="#2563eb" />
                        </View>
                        <View className={`flex-1 ${isRTL ? 'mr-4 items-end' : 'ml-4'}`}>
                            <Text className="text-xl font-bold text-secondary-800">{profile?.name || 'User'}</Text>
                            <Text className="text-secondary-500">{user?.email}</Text>
                            {cityName && (
                                <View className={`flex-row items-center mt-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
                                    <Ionicons name="location-outline" size={14} color="#64748b" />
                                    <Text className={`text-secondary-500 ${isRTL ? 'mr-1' : 'ml-1'}`}>{cityName}</Text>
                                </View>
                            )}
                        </View>
                    </View>
                </View>

                {/* Menu */}
                <View className="bg-white mt-4">
                    <MenuItem
                        icon="list-outline"
                        title={t('listing.myListings')}
                        onPress={() => navigation.navigate('MyListings')}
                    />
                    <MenuItem
                        icon="language-outline"
                        title={`${t('account.language')}: ${language === 'ar' ? t('account.arabic') : t('account.english')}`}
                        onPress={handleLanguageToggle}
                    />
                </View>

                {/* Logout */}
                <View className="bg-white mt-4">
                    <MenuItem
                        icon="log-out-outline"
                        title={t('auth.logout')}
                        onPress={handleSignOut}
                        danger
                    />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
