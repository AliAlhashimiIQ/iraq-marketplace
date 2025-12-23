import * as ImagePicker from 'expo-image-picker';
import { supabase, getStoragePublicUrl } from '../lib/supabase';
import { STORAGE_BUCKETS } from '../lib/constants';

/**
 * Upload an image to Supabase Storage
 */
export async function uploadListingImage(
    listingId: string,
    uri: string,
    sortOrder: number
): Promise<{ path: string; publicUrl: string }> {
    // Generate unique filename
    const fileExt = uri.split('.').pop() || 'jpg';
    const fileName = `${Date.now()}_${sortOrder}.${fileExt}`;
    const filePath = `${listingId}/${fileName}`;

    // Fetch the image as blob
    const response = await fetch(uri);
    const blob = await response.blob();

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKETS.LISTING_IMAGES)
        .upload(filePath, blob, {
            contentType: `image/${fileExt}`,
            upsert: false,
        });

    if (uploadError) {
        console.error('Error uploading image:', uploadError);
        throw uploadError;
    }

    // Save image record to database
    const { error: dbError } = await supabase
        .from('listing_images')
        .insert({
            listing_id: listingId,
            path: filePath,
            sort_order: sortOrder,
        });

    if (dbError) {
        console.error('Error saving image record:', dbError);
        throw dbError;
    }

    return {
        path: filePath,
        publicUrl: getStoragePublicUrl(STORAGE_BUCKETS.LISTING_IMAGES, filePath),
    };
}

/**
 * Delete an image from storage and database
 */
export async function deleteListingImage(
    imageId: string,
    path: string
): Promise<void> {
    // Delete from storage
    const { error: storageError } = await supabase.storage
        .from(STORAGE_BUCKETS.LISTING_IMAGES)
        .remove([path]);

    if (storageError) {
        console.error('Error deleting from storage:', storageError);
    }

    // Delete from database
    const { error: dbError } = await supabase
        .from('listing_images')
        .delete()
        .eq('id', imageId);

    if (dbError) {
        console.error('Error deleting image record:', dbError);
        throw dbError;
    }
}

/**
 * Get public URL for an image
 */
export function getImagePublicUrl(path: string): string {
    return getStoragePublicUrl(STORAGE_BUCKETS.LISTING_IMAGES, path);
}

/**
 * Delete all images for a listing
 */
export async function deleteAllListingImages(listingId: string): Promise<void> {
    // Get all image paths
    const { data: images } = await supabase
        .from('listing_images')
        .select('path')
        .eq('listing_id', listingId);

    if (images?.length) {
        // Delete from storage
        const paths = images.map(img => img.path);
        await supabase.storage
            .from(STORAGE_BUCKETS.LISTING_IMAGES)
            .remove(paths);
    }

    // Database records will be deleted by cascade
}

/**
 * Pick images from device
 */
export async function pickImages(maxCount: number = 8): Promise<string[]> {
    // Request permission
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== 'granted') {
        throw new Error('Permission to access media library was denied');
    }

    // Pick images
    const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
        selectionLimit: maxCount,
    });

    if (result.canceled) {
        return [];
    }

    return result.assets.map(asset => asset.uri);
}

/**
 * Take a photo with camera
 */
export async function takePhoto(): Promise<string | null> {
    // Request permission
    const { status } = await ImagePicker.requestCameraPermissionsAsync();

    if (status !== 'granted') {
        throw new Error('Permission to access camera was denied');
    }

    // Take photo
    const result = await ImagePicker.launchCameraAsync({
        quality: 0.8,
    });

    if (result.canceled) {
        return null;
    }

    return result.assets[0].uri;
}
