import React from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '../context/I18nContext';
import { pickImages, takePhoto } from '../api/storage';
import { MAX_LISTING_IMAGES } from '../lib/constants';

interface ImagePickerGridProps {
    images: string[]; // Array of URIs
    onImagesChange: (images: string[]) => void;
    maxImages?: number;
}

export function ImagePickerGrid({
    images,
    onImagesChange,
    maxImages = MAX_LISTING_IMAGES,
}: ImagePickerGridProps) {
    const { t, isRTL } = useI18n();

    const handlePickImages = async () => {
        try {
            const remaining = maxImages - images.length;
            if (remaining <= 0) return;

            const uris = await pickImages(remaining);
            if (uris.length > 0) {
                onImagesChange([...images, ...uris]);
            }
        } catch (error: any) {
            Alert.alert('Error', error.message);
        }
    };

    const handleTakePhoto = async () => {
        try {
            if (images.length >= maxImages) return;

            const uri = await takePhoto();
            if (uri) {
                onImagesChange([...images, uri]);
            }
        } catch (error: any) {
            Alert.alert('Error', error.message);
        }
    };

    const handleRemoveImage = (index: number) => {
        const newImages = [...images];
        newImages.splice(index, 1);
        onImagesChange(newImages);
    };

    const handleShowOptions = () => {
        Alert.alert(
            t('listing.images'),
            '',
            [
                { text: isRTL ? 'المعرض' : 'Gallery', onPress: handlePickImages },
                { text: isRTL ? 'الكاميرا' : 'Camera', onPress: handleTakePhoto },
                { text: t('common.cancel'), style: 'cancel' },
            ]
        );
    };

    return (
        <View>
            <Text className={`text-secondary-700 font-medium mb-2 ${isRTL ? 'text-right' : ''}`}>
                {t('listing.images')} ({images.length}/{maxImages})
            </Text>

            <View className="flex-row flex-wrap gap-3">
                {/* Existing images */}
                {images.map((uri, index) => (
                    <View key={index} className="relative">
                        <Image
                            source={{ uri }}
                            className="w-24 h-24 rounded-xl bg-secondary-100"
                            resizeMode="cover"
                        />
                        <TouchableOpacity
                            onPress={() => handleRemoveImage(index)}
                            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full items-center justify-center"
                        >
                            <Ionicons name="close" size={14} color="#fff" />
                        </TouchableOpacity>
                        {index === 0 && (
                            <View className="absolute bottom-1 left-1 bg-primary-600 px-1.5 py-0.5 rounded">
                                <Text className="text-white text-xs">
                                    {isRTL ? 'رئيسية' : 'Main'}
                                </Text>
                            </View>
                        )}
                    </View>
                ))}

                {/* Add button */}
                {images.length < maxImages && (
                    <TouchableOpacity
                        onPress={handleShowOptions}
                        className="w-24 h-24 bg-secondary-100 rounded-xl items-center justify-center border-2 border-dashed border-secondary-300"
                    >
                        <Ionicons name="add" size={32} color="#64748b" />
                        <Text className="text-secondary-500 text-xs mt-1">
                            {isRTL ? 'إضافة' : 'Add'}
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
}
