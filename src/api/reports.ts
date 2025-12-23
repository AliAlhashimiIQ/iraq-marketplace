import { supabase } from '../lib/supabase';
import type { Report } from '../types';

/**
 * Create a report for a listing
 */
export async function createReport(
    reporterId: string,
    listingId: string,
    reason: string,
    notes?: string
): Promise<Report> {
    const { data, error } = await supabase
        .from('reports')
        .insert({
            reporter_id: reporterId,
            listing_id: listingId,
            reason,
            notes: notes || null,
        })
        .select()
        .single();

    if (error) {
        console.error('Error creating report:', error);
        throw error;
    }

    return data as Report;
}

/**
 * Fetch user's reports
 */
export async function fetchMyReports(userId: string): Promise<Report[]> {
    const { data, error } = await supabase
        .from('reports')
        .select('*')
        .eq('reporter_id', userId)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching reports:', error);
        throw error;
    }

    return data || [];
}
