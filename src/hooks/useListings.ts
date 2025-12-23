import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    fetchListings,
    fetchListingById,
    fetchMyListings,
    createListing,
    updateListing,
    deleteListing,
    bumpListing,
    fetchCategories,
} from '../api/listings';
import { useAuth } from '../context/AuthContext';
import type { ListingFilters, SortOption, CreateListingInput } from '../types';

// Query keys
export const listingsKeys = {
    all: ['listings'] as const,
    lists: () => [...listingsKeys.all, 'list'] as const,
    list: (filters: ListingFilters, sort: SortOption) =>
        [...listingsKeys.lists(), { filters, sort }] as const,
    details: () => [...listingsKeys.all, 'detail'] as const,
    detail: (id: string) => [...listingsKeys.details(), id] as const,
    my: (userId: string) => [...listingsKeys.all, 'my', userId] as const,
    categories: ['categories'] as const,
};

/**
 * Hook for fetching paginated listings
 */
export function useListings(filters?: ListingFilters, sort: SortOption = 'newest') {
    const { user } = useAuth();

    return useInfiniteQuery({
        queryKey: listingsKeys.list(filters || {}, sort),
        queryFn: ({ pageParam = 0 }) =>
            fetchListings({ filters, sort, page: pageParam, userId: user?.id }),
        getNextPageParam: (lastPage, pages) =>
            lastPage.hasMore ? pages.length : undefined,
        initialPageParam: 0,
    });
}

/**
 * Hook for fetching a single listing
 */
export function useListing(id: string) {
    return useQuery({
        queryKey: listingsKeys.detail(id),
        queryFn: () => fetchListingById(id),
        enabled: !!id,
    });
}

/**
 * Hook for fetching user's own listings
 */
export function useMyListings() {
    const { user } = useAuth();

    return useQuery({
        queryKey: listingsKeys.my(user?.id || ''),
        queryFn: () => fetchMyListings(user!.id),
        enabled: !!user?.id,
    });
}

/**
 * Hook for fetching categories
 */
export function useCategories() {
    return useQuery({
        queryKey: listingsKeys.categories,
        queryFn: fetchCategories,
        staleTime: 1000 * 60 * 60, // Cache for 1 hour
    });
}

/**
 * Hook for creating a listing
 */
export function useCreateListing() {
    const queryClient = useQueryClient();
    const { user } = useAuth();

    return useMutation({
        mutationFn: (input: CreateListingInput) => createListing(user!.id, input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: listingsKeys.all });
        },
    });
}

/**
 * Hook for updating a listing
 */
export function useUpdateListing() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, input }: { id: string; input: Partial<CreateListingInput> }) =>
            updateListing(id, input),
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: listingsKeys.detail(id) });
            queryClient.invalidateQueries({ queryKey: listingsKeys.all });
        },
    });
}

/**
 * Hook for deleting a listing
 */
export function useDeleteListing() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => deleteListing(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: listingsKeys.all });
        },
    });
}

/**
 * Hook for bumping a listing
 */
export function useBumpListing() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => bumpListing(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: listingsKeys.all });
        },
    });
}
