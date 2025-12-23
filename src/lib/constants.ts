/**
 * Iraqi cities list
 */
export const CITIES = [
    { id: 'baghdad', name_ar: 'بغداد', name_en: 'Baghdad' },
    { id: 'basra', name_ar: 'البصرة', name_en: 'Basra' },
    { id: 'mosul', name_ar: 'الموصل', name_en: 'Mosul' },
    { id: 'erbil', name_ar: 'أربيل', name_en: 'Erbil' },
    { id: 'najaf', name_ar: 'النجف', name_en: 'Najaf' },
    { id: 'karbala', name_ar: 'كربلاء', name_en: 'Karbala' },
    { id: 'kirkuk', name_ar: 'كركوك', name_en: 'Kirkuk' },
    { id: 'sulaymaniyah', name_ar: 'السليمانية', name_en: 'Sulaymaniyah' },
    { id: 'dohuk', name_ar: 'دهوك', name_en: 'Dohuk' },
    { id: 'diyala', name_ar: 'ديالى', name_en: 'Diyala' },
    { id: 'anbar', name_ar: 'الأنبار', name_en: 'Anbar' },
    { id: 'wasit', name_ar: 'واسط', name_en: 'Wasit' },
    { id: 'maysan', name_ar: 'ميسان', name_en: 'Maysan' },
    { id: 'dhi_qar', name_ar: 'ذي قار', name_en: 'Dhi Qar' },
    { id: 'muthanna', name_ar: 'المثنى', name_en: 'Muthanna' },
    { id: 'qadisiyyah', name_ar: 'القادسية', name_en: 'Qadisiyyah' },
    { id: 'babylon', name_ar: 'بابل', name_en: 'Babylon' },
    { id: 'saladin', name_ar: 'صلاح الدين', name_en: 'Saladin' },
];

/**
 * Condition options
 */
export const CONDITIONS = [
    { value: 'new', label_ar: 'جديد', label_en: 'New' },
    { value: 'used', label_ar: 'مستعمل', label_en: 'Used' },
] as const;

/**
 * Currency options
 */
export const CURRENCIES = [
    { value: 'IQD', label_ar: 'دينار عراقي', label_en: 'Iraqi Dinar', symbol: 'د.ع' },
    { value: 'USD', label_ar: 'دولار أمريكي', label_en: 'US Dollar', symbol: '$' },
] as const;

/**
 * Report reasons
 */
export const REPORT_REASONS = [
    { value: 'spam', label_ar: 'رسالة مزعجة', label_en: 'Spam' },
    { value: 'inappropriate', label_ar: 'محتوى غير لائق', label_en: 'Inappropriate content' },
    { value: 'fraud', label_ar: 'احتيال', label_en: 'Fraud' },
    { value: 'wrong_category', label_ar: 'فئة خاطئة', label_en: 'Wrong category' },
    { value: 'other', label_ar: 'أخرى', label_en: 'Other' },
] as const;

/**
 * Sort options
 */
export const SORT_OPTIONS = [
    { value: 'newest', label_ar: 'الأحدث', label_en: 'Newest' },
    { value: 'price_low', label_ar: 'السعر: الأقل', label_en: 'Price: Low to High' },
    { value: 'price_high', label_ar: 'السعر: الأعلى', label_en: 'Price: High to Low' },
] as const;

/**
 * Pagination
 */
export const PAGE_SIZE = 20;

/**
 * Storage bucket names
 */
export const STORAGE_BUCKETS = {
    LISTING_IMAGES: 'listing-images',
} as const;

/**
 * Max images per listing
 */
export const MAX_LISTING_IMAGES = 8;

/**
 * Bump cooldown in hours
 */
export const BUMP_COOLDOWN_HOURS = 24;

/**
 * Message throttle in milliseconds
 */
export const MESSAGE_THROTTLE_MS = 2000;
