import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    fetchFavorites,
    fetchFavoriteIds,
    addFavorite,
    removeFavorite,
    toggleFavorite,
} from '../api/favorites';
import { useAuth } from '../context/AuthContext';

// Query keys
export const favoritesKeys = {
    all: ['favorites'] as const,
    list: (userId: string) => [...favoritesKeys.all, 'list', userId] as const,
    ids: (userId: string) => [...favoritesKeys.all, 'ids', userId] as const,
};

/**
 * Hook for fetching favorites with listing data
 */
export function useFavorites() {
    const { user } = useAuth();

    return useQuery({
        queryKey: favoritesKeys.list(user?.id || ''),
        queryFn: () => fetchFavorites(user!.id),
        enabled: !!user?.id,
    });
}

/**
 * Hook for fetching favorite IDs (for quick checking)
 */
export function useFavoriteIds() {
    const { user } = useAuth();

    return useQuery({
        queryKey: favoritesKeys.ids(user?.id || ''),
        queryFn: () => fetchFavoriteIds(user!.id),
        enabled: !!user?.id,
    });
}

/**
 * Hook for toggling favorite status
 */
export function useToggleFavorite() {
    const queryClient = useQueryClient();
    const { user } = useAuth();

    return useMutation({
        mutationFn: (listingId: string) => toggleFavorite(user!.id, listingId),
        onMutate: async (listingId) => {
            // Optimistic update for favorite IDs
            await queryClient.cancelQueries({ queryKey: favoritesKeys.ids(user!.id) });

            const previousIds = queryClient.getQueryData<string[]>(
                favoritesKeys.ids(user!.id)
            );

            queryClient.setQueryData<string[]>(
                favoritesKeys.ids(user!.id),
                (old) => {
                    if (!old) return [listingId];
                    if (old.includes(listingId)) {
                        return old.filter(id => id !== listingId);
                    }
                    return [...old, listingId];
                }
            );

            return { previousIds };
        },
        onError: (err, listingId, context) => {
            // Rollback on error
            if (context?.previousIds) {
                queryClient.setQueryData(
                    favoritesKeys.ids(user!.id),
                    context.previousIds
                );
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: favoritesKeys.all });
        },
    });
}

/**
 * Check if a listing is favorited
 */
export function useIsFavorite(listingId: string): boolean {
    const { data: ids = [] } = useFavoriteIds();
    return ids.includes(listingId);
}
