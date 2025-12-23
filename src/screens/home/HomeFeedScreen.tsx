import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    TextInput,
    TouchableOpacity,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '../../context/I18nContext';
import { useListings } from '../../hooks/useListings';
import { useFavoriteIds, useToggleFavorite } from '../../hooks/useFavorites';
import {
    ListingCard,
    LoadingSpinner,
    EmptyState,
    ErrorState,
    FiltersSheet,
} from '../../components';
import type { ListingFilters, SortOption, Listing } from '../../types';

interface HomeFeedScreenProps {
    navigation: any;
}

export function HomeFeedScreen({ navigation }: HomeFeedScreenProps) {
    const { t, isRTL } = useI18n();
    const [searchQuery, setSearchQuery] = useState('');
    const [filters, setFilters] = useState<ListingFilters>({});
    const [sort, setSort] = useState<SortOption>('newest');
    const [filtersVisible, setFiltersVisible] = useState(false);

    // Apply search query to filters
    const activeFilters: ListingFilters = {
        ...filters,
        query: searchQuery || undefined,
    };

    const {
        data,
        isLoading,
        isError,
        refetch,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useListings(activeFilters, sort);

    const { data: favoriteIds = [] } = useFavoriteIds();
    const toggleFavorite = useToggleFavorite();

    // Flatten pages into single array
    const listings = data?.pages.flatMap((page) => page.data) || [];

    const handleListingPress = (listing: Listing) => {
        navigation.navigate('ListingDetail', { id: listing.id });
    };

    const handleFavoritePress = (listingId: string) => {
        toggleFavorite.mutate(listingId);
    };

    const handleLoadMore = () => {
        if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    };

    const handleReset = () => {
        setFilters({});
        setSort('newest');
        setSearchQuery('');
    };

    const renderItem = useCallback(({ item }: { item: Listing }) => (
        <ListingCard
            listing={item}
            onPress={() => handleListingPress(item)}
            onFavoritePress={() => handleFavoritePress(item.id)}
            isFavorite={favoriteIds.includes(item.id)}
        />
    ), [favoriteIds]);

    const renderFooter = () => {
        if (!isFetchingNextPage) return null;
        return <LoadingSpinner />;
    };

    const activeFiltersCount =
        (filters.category_id ? 1 : 0) +
        (filters.city ? 1 : 0) +
        (filters.condition ? 1 : 0) +
        (filters.currency ? 1 : 0);

    return (
        <SafeAreaView className="flex-1 bg-secondary-50" edges={['top']}>
            {/* Header */}
            <View className="bg-white px-4 py-3 border-b border-secondary-100">
                <Text className={`text-2xl font-bold text-primary-600 mb-3 ${isRTL ? 'text-right' : ''}`}>
                    {t('app.name')}
                </Text>

                {/* Search bar */}
                <View className={`flex-row items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <View className={`flex-1 flex-row items-center bg-secondary-100 rounded-xl px-4 py-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                        <Ionicons name="search" size={20} color="#64748b" />
                        <TextInput
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            placeholder={t('filter.searchPlaceholder')}
                            className={`flex-1 text-secondary-800 ${isRTL ? 'mr-2 text-right' : 'ml-2'}`}
                            placeholderTextColor="#94a3b8"
                            returnKeyType="search"
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity onPress={() => setSearchQuery('')}>
                                <Ionicons name="close-circle" size={20} color="#94a3b8" />
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Filter button */}
                    <TouchableOpacity
                        onPress={() => setFiltersVisible(true)}
                        className="relative bg-primary-600 p-3 rounded-xl"
                    >
                        <Ionicons name="options" size={20} color="#fff" />
                        {activeFiltersCount > 0 && (
                            <View className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full items-center justify-center">
                                <Text className="text-white text-xs font-bold">{activeFiltersCount}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            </View>

            {/* Content */}
            {isLoading ? (
                <LoadingSpinner fullScreen />
            ) : isError ? (
                <ErrorState onRetry={refetch} />
            ) : listings.length === 0 ? (
                <EmptyState
                    icon="cube-outline"
                    title={t('listing.noListings')}
                    description={searchQuery ? (isRTL ? 'جرب البحث بكلمات مختلفة' : 'Try different search terms') : undefined}
                />
            ) : (
                <FlatList
                    data={listings}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    columnWrapperStyle={{
                        paddingHorizontal: 16,
                        gap: 16,
                        justifyContent: 'space-between',
                    }}
                    contentContainerStyle={{ padding: 16 }}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={renderFooter}
                    refreshControl={
                        <RefreshControl
                            refreshing={false}
                            onRefresh={refetch}
                            tintColor="#2563eb"
                        />
                    }
                    showsVerticalScrollIndicator={false}
                />
            )}

            {/* Filters Sheet */}
            <FiltersSheet
                visible={filtersVisible}
                onClose={() => setFiltersVisible(false)}
                filters={filters}
                sort={sort}
                onFiltersChange={setFilters}
                onSortChange={setSort}
                onApply={() => { }}
                onReset={handleReset}
            />
        </SafeAreaView>
    );
}
