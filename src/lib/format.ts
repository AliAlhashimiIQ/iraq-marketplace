/**
 * Format price with currency symbol
 */
export function formatPrice(price: number, currency: 'IQD' | 'USD'): string {
    if (currency === 'IQD') {
        // Iraqi Dinar formatting - no decimals, with comma separators
        return `${price.toLocaleString('en-US', { maximumFractionDigits: 0 })} د.ع`;
    } else {
        // USD formatting
        return `$${price.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
    }
}

/**
 * Format relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(date: string | Date, lang: 'ar' | 'en'): string {
    const now = new Date();
    const then = new Date(date);
    const diffInSeconds = Math.floor((now.getTime() - then.getTime()) / 1000);

    const intervals: { [key: string]: { seconds: number; ar: string; en: string } } = {
        year: { seconds: 31536000, ar: 'سنة', en: 'year' },
        month: { seconds: 2592000, ar: 'شهر', en: 'month' },
        week: { seconds: 604800, ar: 'أسبوع', en: 'week' },
        day: { seconds: 86400, ar: 'يوم', en: 'day' },
        hour: { seconds: 3600, ar: 'ساعة', en: 'hour' },
        minute: { seconds: 60, ar: 'دقيقة', en: 'minute' },
    };

    for (const [, interval] of Object.entries(intervals)) {
        const count = Math.floor(diffInSeconds / interval.seconds);
        if (count >= 1) {
            const unit = lang === 'ar' ? interval.ar : interval.en;
            const ago = lang === 'ar' ? 'منذ' : 'ago';

            if (lang === 'ar') {
                return `منذ ${count} ${unit}`;
            } else {
                return `${count} ${unit}${count > 1 ? 's' : ''} ${ago}`;
            }
        }
    }

    return lang === 'ar' ? 'الآن' : 'just now';
}

/**
 * Format date to locale string
 */
export function formatDate(date: string | Date, lang: 'ar' | 'en'): string {
    const d = new Date(date);
    const locale = lang === 'ar' ? 'ar-IQ' : 'en-US';
    return d.toLocaleDateString(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

/**
 * Format phone number for display
 */
export function formatPhoneNumber(phone: string): string {
    // Iraqi phone numbers typically start with 07
    if (phone.startsWith('07') && phone.length === 11) {
        return `${phone.slice(0, 4)} ${phone.slice(4, 7)} ${phone.slice(7)}`;
    }
    return phone;
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength - 3) + '...';
}
