import { supabase } from '../lib/supabase';
import { PAGE_SIZE, BUMP_COOLDOWN_HOURS } from '../lib/constants';
import type {
    Listing,
    ListingFilters,
    SortOption,
    CreateListingInput,
    Category,
    CategoryAttribute,
} from '../types';

/**
 * Fetch listings with filters, pagination, and sorting
 */
export async function fetchListings(params: {
    filters?: ListingFilters;
    sort?: SortOption;
    page?: number;
    userId?: string; // For checking favorites
}): Promise<{ data: Listing[]; hasMore: boolean }> {
    const { filters, sort = 'newest', page = 0 } = params;

    let query = supabase
        .from('listings')
        .select(`
      *,
      images:listing_images(*),
      category:categories(*),
      profile:profiles(id, name, city)
    `)
        .eq('status', 'active')
        .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);

    // Apply filters
    if (filters?.query) {
        query = query.or(`title.ilike.%${filters.query}%,description.ilike.%${filters.query}%`);
    }
    if (filters?.category_id) {
        query = query.eq('category_id', filters.category_id);
    }
    if (filters?.city) {
        query = query.eq('city', filters.city);
    }
    if (filters?.condition) {
        query = query.eq('condition', filters.condition);
    }
    if (filters?.min_price !== undefined) {
        query = query.gte('price', filters.min_price);
    }
    if (filters?.max_price !== undefined) {
        query = query.lte('price', filters.max_price);
    }
    if (filters?.currency) {
        query = query.eq('currency', filters.currency);
    }

    // Apply sorting
    switch (sort) {
        case 'newest':
            query = query.order('bumped_at', { ascending: false, nullsFirst: false })
                .order('created_at', { ascending: false });
            break;
        case 'price_low':
            query = query.order('price', { ascending: true });
            break;
        case 'price_high':
            query = query.order('price', { ascending: false });
            break;
    }

    const { data, error } = await query;

    if (error) {
        console.error('Error fetching listings:', error);
        throw error;
    }

    // Sort images by sort_order
    const listings = (data || []).map(listing => ({
        ...listing,
        images: (listing.images || []).sort((a: any, b: any) => a.sort_order - b.sort_order),
    }));

    return {
        data: listings as Listing[],
        hasMore: listings.length === PAGE_SIZE,
    };
}

/**
 * Fetch a single listing by ID
 */
export async function fetchListingById(id: string): Promise<Listing | null> {
    const { data, error } = await supabase
        .from('listings')
        .select(`
      *,
      images:listing_images(*),
      category:categories(*),
      profile:profiles(id, name, city, phone)
    `)
        .eq('id', id)
        .single();

    if (error) {
        console.error('Error fetching listing:', error);
        return null;
    }

    return {
        ...data,
        images: (data.images || []).sort((a: any, b: any) => a.sort_order - b.sort_order),
    } as Listing;
}

/**
 * Fetch user's own listings
 */
export async function fetchMyListings(userId: string): Promise<Listing[]> {
    const { data, error } = await supabase
        .from('listings')
        .select(`
      *,
      images:listing_images(*),
      category:categories(*)
    `)
        .eq('user_id', userId)
        .neq('status', 'deleted')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching my listings:', error);
        throw error;
    }

    return (data || []).map(listing => ({
        ...listing,
        images: (listing.images || []).sort((a: any, b: any) => a.sort_order - b.sort_order),
    })) as Listing[];
}

/**
 * Create a new listing
 */
export async function createListing(
    userId: string,
    input: CreateListingInput
): Promise<{ id: string } | null> {
    const { data, error } = await supabase
        .from('listings')
        .insert({
            user_id: userId,
            title: input.title,
            description: input.description || null,
            price: input.price,
            currency: input.currency,
            category_id: input.category_id || null,
            city: input.city,
            neighborhood: input.neighborhood || null,
            condition: input.condition || null,
            negotiable: input.negotiable || false,
            contact_phone: input.contact_phone || null,
            contact_chat: input.contact_chat !== false,
            status: 'active',
        })
        .select('id')
        .single();

    if (error) {
        console.error('Error creating listing:', error);
        throw error;
    }

    return data;
}

/**
 * Update an existing listing
 */
export async function updateListing(
    id: string,
    input: Partial<CreateListingInput>
): Promise<void> {
    const { error } = await supabase
        .from('listings')
        .update({
            ...(input.title && { title: input.title }),
            ...(input.description !== undefined && { description: input.description }),
            ...(input.price !== undefined && { price: input.price }),
            ...(input.currency && { currency: input.currency }),
            ...(input.category_id !== undefined && { category_id: input.category_id }),
            ...(input.city && { city: input.city }),
            ...(input.neighborhood !== undefined && { neighborhood: input.neighborhood }),
            ...(input.condition !== undefined && { condition: input.condition }),
            ...(input.negotiable !== undefined && { negotiable: input.negotiable }),
            ...(input.contact_phone !== undefined && { contact_phone: input.contact_phone }),
            ...(input.contact_chat !== undefined && { contact_chat: input.contact_chat }),
        })
        .eq('id', id);

    if (error) {
        console.error('Error updating listing:', error);
        throw error;
    }
}

/**
 * Delete a listing (soft delete)
 */
export async function deleteListing(id: string): Promise<void> {
    const { error } = await supabase
        .from('listings')
        .update({ status: 'deleted' })
        .eq('id', id);

    if (error) {
        console.error('Error deleting listing:', error);
        throw error;
    }
}

/**
 * Bump a listing (refresh its timestamp)
 * Enforces 24h cooldown
 */
export async function bumpListing(id: string): Promise<{ success: boolean; message: string }> {
    // First check if bump is allowed
    const { data: listing } = await supabase
        .from('listings')
        .select('bumped_at, created_at')
        .eq('id', id)
        .single();

    if (!listing) {
        return { success: false, message: 'Listing not found' };
    }

    const lastBump = listing.bumped_at ? new Date(listing.bumped_at) : new Date(listing.created_at);
    const now = new Date();
    const hoursSinceBump = (now.getTime() - lastBump.getTime()) / (1000 * 60 * 60);

    if (hoursSinceBump < BUMP_COOLDOWN_HOURS) {
        return {
            success: false,
            message: `You can bump again in ${Math.ceil(BUMP_COOLDOWN_HOURS - hoursSinceBump)} hours`
        };
    }

    // Perform bump
    const { error } = await supabase
        .from('listings')
        .update({ bumped_at: new Date().toISOString() })
        .eq('id', id);

    if (error) {
        return { success: false, message: error.message };
    }

    return { success: true, message: 'Listing bumped successfully' };
}

/**
 * Fetch all categories
 */
export async function fetchCategories(): Promise<Category[]> {
    const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('id');

    if (error) {
        console.error('Error fetching categories:', error);
        throw error;
    }

    return data || [];
}

/**
 * Fetch category attributes (for Sahibinden-like features)
 */
export async function fetchCategoryAttributes(categoryId: number): Promise<CategoryAttribute[]> {
    const { data, error } = await supabase
        .from('category_attributes')
        .select(`
      *,
      options:attribute_options(*)
    `)
        .eq('category_id', categoryId)
        .order('sort_order');

    if (error) {
        console.error('Error fetching category attributes:', error);
        throw error;
    }

    return data || [];
}
