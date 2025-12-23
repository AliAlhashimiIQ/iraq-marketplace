/**
 * User profile
 */
export interface Profile {
    id: string;
    name: string;
    phone: string | null;
    city: string | null;
    created_at: string;
}

/**
 * Category
 */
export interface Category {
    id: number;
    name_ar: string;
    name_en: string;
    slug: string;
    parent_id: number | null;
    created_at: string;
}

/**
 * Listing status
 */
export type ListingStatus = 'active' | 'sold' | 'deleted' | 'pending';

/**
 * Currency type
 */
export type Currency = 'IQD' | 'USD';

/**
 * Condition type
 */
export type Condition = 'new' | 'used';

/**
 * Listing
 */
export interface Listing {
    id: string;
    user_id: string;
    title: string;
    description: string | null;
    price: number;
    currency: Currency;
    category_id: number | null;
    city: string;
    neighborhood: string | null;
    condition: Condition | null;
    negotiable: boolean;
    contact_phone: string | null;
    contact_chat: boolean;
    status: ListingStatus;
    bumped_at: string | null;
    created_at: string;
    updated_at: string;
    // Joined data
    images?: ListingImage[];
    category?: Category;
    profile?: Profile;
    is_favorite?: boolean;
}

/**
 * Listing image
 */
export interface ListingImage {
    id: string;
    listing_id: string;
    path: string;
    sort_order: number;
    created_at: string;
}

/**
 * Favorite
 */
export interface Favorite {
    user_id: string;
    listing_id: string;
    created_at: string;
    listing?: Listing;
}

/**
 * Report
 */
export interface Report {
    id: string;
    reporter_id: string;
    listing_id: string;
    reason: string;
    notes: string | null;
    created_at: string;
}

/**
 * Conversation
 */
export interface Conversation {
    id: string;
    buyer_id: string;
    seller_id: string;
    listing_id: string;
    created_at: string;
    last_message_at: string;
    // Joined data
    listing?: Listing;
    buyer?: Profile;
    seller?: Profile;
    last_message?: Message;
}

/**
 * Message
 */
export interface Message {
    id: string;
    conversation_id: string;
    sender_id: string;
    body: string;
    created_at: string;
    read_at: string | null;
    // Joined data
    sender?: Profile;
}

/**
 * Category attribute (for future Sahibinden-like features)
 */
export interface CategoryAttribute {
    id: number;
    category_id: number;
    key: string;
    label_ar: string;
    label_en: string;
    data_type: 'text' | 'number' | 'select' | 'boolean';
    is_required: boolean;
    sort_order: number;
    created_at: string;
    // Joined data
    options?: AttributeOption[];
}

/**
 * Attribute option (for select-type attributes)
 */
export interface AttributeOption {
    id: number;
    attribute_id: number;
    value: string;
    label_ar: string;
    label_en: string;
    sort_order: number;
}

/**
 * Listing attribute value
 */
export interface ListingAttributeValue {
    listing_id: string;
    attribute_id: number;
    value_text: string | null;
    value_number: number | null;
    value_boolean: boolean | null;
    option_id: number | null;
    // Joined data
    attribute?: CategoryAttribute;
    option?: AttributeOption;
}

/**
 * Listing filters for search
 */
export interface ListingFilters {
    query?: string;
    category_id?: number;
    city?: string;
    condition?: Condition;
    min_price?: number;
    max_price?: number;
    currency?: Currency;
}

/**
 * Sort option
 */
export type SortOption = 'newest' | 'price_low' | 'price_high';

/**
 * Create listing input
 */
export interface CreateListingInput {
    title: string;
    description?: string;
    price: number;
    currency: Currency;
    category_id?: number;
    city: string;
    neighborhood?: string;
    condition?: Condition;
    negotiable?: boolean;
    contact_phone?: string;
    contact_chat?: boolean;
    extra_details?: string; // Simple textarea for MVP
}

/**
 * Auth session
 */
export interface AuthSession {
    user: {
        id: string;
        email: string;
    };
    access_token: string;
    refresh_token: string;
}
