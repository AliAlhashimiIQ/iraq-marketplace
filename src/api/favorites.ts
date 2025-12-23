import { supabase } from '../lib/supabase';
import type { Favorite, Listing } from '../types';

/**
 * Fetch user's favorites with listing data
 */
export async function fetchFavorites(userId: string): Promise<Favorite[]> {
    const { data, error } = await supabase
        .from('favorites')
        .select(`
      *,
      listing:listings(
        *,
        images:listing_images(*),
        category:categories(*)
      )
    `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching favorites:', error);
        throw error;
    }

    // Filter out listings that are not active
    return (data || []).filter(fav => fav.listing?.status === 'active');
}

/**
 * Check if a listing is favorited by the user
 */
export async function checkIsFavorite(userId: string, listingId: string): Promise<boolean> {
    const { data, error } = await supabase
        .from('favorites')
        .select('listing_id')
        .eq('user_id', userId)
        .eq('listing_id', listingId)
        .maybeSingle();

    if (error) {
        console.error('Error checking favorite:', error);
        return false;
    }

    return !!data;
}

/**
 * Get all favorite listing IDs for a user
 */
export async function fetchFavoriteIds(userId: string): Promise<string[]> {
    const { data, error } = await supabase
        .from('favorites')
        .select('listing_id')
        .eq('user_id', userId);

    if (error) {
        console.error('Error fetching favorite IDs:', error);
        return [];
    }

    return (data || []).map(f => f.listing_id);
}

/**
 * Add a listing to favorites
 */
export async function addFavorite(userId: string, listingId: string): Promise<void> {
    const { error } = await supabase
        .from('favorites')
        .insert({
            user_id: userId,
            listing_id: listingId,
        });

    if (error) {
        // Ignore duplicate key errors
        if (!error.message.includes('duplicate')) {
            console.error('Error adding favorite:', error);
            throw error;
        }
    }
}

/**
 * Remove a listing from favorites
 */
export async function removeFavorite(userId: string, listingId: string): Promise<void> {
    const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', userId)
        .eq('listing_id', listingId);

    if (error) {
        console.error('Error removing favorite:', error);
        throw error;
    }
}

/**
 * Toggle favorite status
 */
export async function toggleFavorite(
    userId: string,
    listingId: string
): Promise<{ isFavorite: boolean }> {
    const isFavorite = await checkIsFavorite(userId, listingId);

    if (isFavorite) {
        await removeFavorite(userId, listingId);
        return { isFavorite: false };
    } else {
        await addFavorite(userId, listingId);
        return { isFavorite: true };
    }
}
