import React, { useState, useRef } from 'react';
import {
    View,
    Image,
    Dimensions,
    FlatList,
    TouchableOpacity,
    Text,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getImagePublicUrl } from '../api/storage';
import type { ListingImage } from '../types';

const { width } = Dimensions.get('window');

interface ImageCarouselProps {
    images: ListingImage[];
}

export function ImageCarousel({ images }: ImageCarouselProps) {
    const [activeIndex, setActiveIndex] = useState(0);
    const flatListRef = useRef<FlatList>(null);

    if (!images.length) {
        return (
            <View className="w-full h-72 bg-secondary-100 items-center justify-center">
                <Ionicons name="image-outline" size={64} color="#94a3b8" />
                <Text className="text-secondary-400 mt-2">No images</Text>
            </View>
        );
    }

    const handleScroll = (event: any) => {
        const slideIndex = Math.round(event.nativeEvent.contentOffset.x / width);
        setActiveIndex(slideIndex);
    };

    return (
        <View className="relative">
            <FlatList
                ref={flatListRef}
                data={images}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <Image
                        source={{ uri: getImagePublicUrl(item.path) }}
                        style={{ width, height: 288 }}
                        resizeMode="cover"
                    />
                )}
            />

            {/* Pagination dots */}
            {images.length > 1 && (
                <View className="absolute bottom-4 left-0 right-0 flex-row justify-center">
                    {images.map((_, index) => (
                        <View
                            key={index}
                            className={`w-2 h-2 rounded-full mx-1 ${index === activeIndex ? 'bg-white' : 'bg-white/50'
                                }`}
                        />
                    ))}
                </View>
            )}

            {/* Image counter */}
            <View className="absolute top-4 right-4 bg-black/50 px-2 py-1 rounded-full">
                <Text className="text-white text-sm">
                    {activeIndex + 1} / {images.length}
                </Text>
            </View>
        </View>
    );
}
