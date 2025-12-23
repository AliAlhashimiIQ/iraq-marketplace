import React from 'react';
import { View, FlatList, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useI18n } from '../../context/I18nContext';
import { useFavorites, useToggleFavorite } from '../../hooks/useFavorites';
import { ListingCard, LoadingSpinner, EmptyState, ErrorState } from '../../components';
import type { Listing } from '../../types';

export function FavoritesScreen({ navigation }: { navigation: any }) {
    const { t, isRTL } = useI18n();
    const { data: favorites = [], isLoading, isError, refetch } = useFavorites();
    const toggleFavorite = useToggleFavorite();

    const handleListingPress = (listing: Listing) => {
        navigation.navigate('Home', { screen: 'ListingDetail', params: { id: listing.id } });
    };

    if (isLoading) return <LoadingSpinner fullScreen />;
    if (isError) return <ErrorState onRetry={refetch} />;

    return (
        <SafeAreaView className="flex-1 bg-secondary-50" edges={['top']}>
            {favorites.length === 0 ? (
                <EmptyState icon="heart-outline" title={t('favorites.empty')} />
            ) : (
                <FlatList
                    data={favorites}
                    renderItem={({ item }) => (
                        <ListingCard
                            listing={item.listing!}
                            onPress={() => handleListingPress(item.listing!)}
                            onFavoritePress={() => toggleFavorite.mutate(item.listing_id)}
                            isFavorite={true}
                        />
                    )}
                    keyExtractor={(item) => item.listing_id}
                    numColumns={2}
                    columnWrapperStyle={{ paddingHorizontal: 16, gap: 16, justifyContent: 'space-between' }}
                    contentContainerStyle={{ padding: 16 }}
                    refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} />}
                />
            )}
        </SafeAreaView>
    );
}
