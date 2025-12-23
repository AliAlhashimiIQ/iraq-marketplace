import { supabase } from '../lib/supabase';
import type { Profile } from '../types';

/**
 * Sign up a new user
 */
export async function signUp(
    email: string,
    password: string,
    profile: { name: string; phone?: string; city?: string }
): Promise<{ user: { id: string; email: string } | null; error: Error | null }> {
    // Create auth user
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
    });

    if (error) {
        return { user: null, error };
    }

    if (!data.user) {
        return { user: null, error: new Error('User creation failed') };
    }

    // Create profile
    const { error: profileError } = await supabase.from('profiles').insert({
        id: data.user.id,
        name: profile.name,
        phone: profile.phone || null,
        city: profile.city || null,
    });

    if (profileError) {
        return { user: null, error: profileError };
    }

    return {
        user: { id: data.user.id, email: data.user.email! },
        error: null
    };
}

/**
 * Sign in an existing user
 */
export async function signIn(
    email: string,
    password: string
): Promise<{ user: { id: string; email: string } | null; error: Error | null }> {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        return { user: null, error };
    }

    if (!data.user) {
        return { user: null, error: new Error('Login failed') };
    }

    return {
        user: { id: data.user.id, email: data.user.email! },
        error: null
    };
}

/**
 * Sign out the current user
 */
export async function signOut(): Promise<{ error: Error | null }> {
    const { error } = await supabase.auth.signOut();
    return { error };
}

/**
 * Get the current session
 */
export async function getSession() {
    const { data, error } = await supabase.auth.getSession();
    return { session: data.session, error };
}

/**
 * Get the current user
 */
export async function getUser() {
    const { data, error } = await supabase.auth.getUser();
    return { user: data.user, error };
}

/**
 * Get the current user's profile
 */
export async function getProfile(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

    if (error) {
        console.error('Error fetching profile:', error);
        return null;
    }

    return data;
}

/**
 * Update the current user's profile
 */
export async function updateProfile(
    userId: string,
    updates: Partial<Pick<Profile, 'name' | 'phone' | 'city'>>
): Promise<{ error: Error | null }> {
    const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId);

    return { error };
}
