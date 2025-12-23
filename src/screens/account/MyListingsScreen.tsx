import React from 'react';
import { View, FlatList, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '../../context/I18nContext';
import { useMyListings, useDeleteListing, useBumpListing } from '../../hooks/useListings';
import { ListingCard, LoadingSpinner, EmptyState, ErrorState } from '../../components';
import type { Listing } from '../../types';

export function MyListingsScreen({ navigation }: { navigation: any }) {
    const { t, isRTL } = useI18n();
    const { data: listings = [], isLoading, isError, refetch } = useMyListings();
    const deleteListing = useDeleteListing();
    const bumpListing = useBumpListing();

    const handleListingPress = (listing: Listing) => {
        navigation.navigate('Home', { screen: 'ListingDetail', params: { id: listing.id } });
    };

    const handleEdit = (listing: Listing) => {
        navigation.navigate('EditListing', { id: listing.id });
    };

    const handleDelete = (listing: Listing) => {
        Alert.alert(
            t('listing.delete'),
            isRTL ? 'هل أنت متأكد؟' : 'Are you sure?',
            [
                { text: t('common.cancel'), style: 'cancel' },
                {
                    text: t('common.delete'),
                    style: 'destructive',
                    onPress: () => deleteListing.mutate(listing.id),
                },
            ]
        );
    };

    if (isLoading) return <LoadingSpinner fullScreen />;
    if (isError) return <ErrorState onRetry={refetch} />;

    return (
        <SafeAreaView className="flex-1 bg-secondary-50" edges={['top']}>
            {listings.length === 0 ? (
                <EmptyState
                    icon="cube-outline"
                    title={t('listing.noListings')}
                    actionLabel={t('listing.create')}
                    onAction={() => navigation.navigate('Create')}
                />
            ) : (
                <FlatList
                    data={listings}
                    renderItem={({ item }) => (
                        <ListingCard
                            listing={item}
                            onPress={() => handleListingPress(item)}
                        />
                    )}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    columnWrapperStyle={{ paddingHorizontal: 16, gap: 16, justifyContent: 'space-between' }}
                    contentContainerStyle={{ padding: 16 }}
                    refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} />}
                />
            )}
        </SafeAreaView>
    );
}
