import { I18nManager } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Language = 'ar' | 'en';

// Translation dictionary
const translations: Record<Language, Record<string, string>> = {
    ar: {
        // App
        'app.name': 'سوق العراق',

        // Auth
        'auth.login': 'تسجيل الدخول',
        'auth.signup': 'إنشاء حساب',
        'auth.logout': 'تسجيل الخروج',
        'auth.email': 'البريد الإلكتروني',
        'auth.password': 'كلمة المرور',
        'auth.confirmPassword': 'تأكيد كلمة المرور',
        'auth.name': 'الاسم',
        'auth.phone': 'رقم الهاتف',
        'auth.city': 'المدينة',
        'auth.noAccount': 'ليس لديك حساب؟',
        'auth.hasAccount': 'لديك حساب؟',
        'auth.loginError': 'خطأ في تسجيل الدخول',
        'auth.signupError': 'خطأ في إنشاء الحساب',

        // Navigation
        'nav.home': 'الرئيسية',
        'nav.create': 'إضافة',
        'nav.favorites': 'المفضلة',
        'nav.messages': 'الرسائل',
        'nav.account': 'حسابي',

        // Listings
        'listing.title': 'العنوان',
        'listing.description': 'الوصف',
        'listing.price': 'السعر',
        'listing.currency': 'العملة',
        'listing.category': 'الفئة',
        'listing.city': 'المدينة',
        'listing.neighborhood': 'الحي',
        'listing.condition': 'الحالة',
        'listing.new': 'جديد',
        'listing.used': 'مستعمل',
        'listing.negotiable': 'قابل للتفاوض',
        'listing.contactPhone': 'رقم التواصل',
        'listing.contactChat': 'التواصل عبر الدردشة',
        'listing.images': 'الصور',
        'listing.create': 'إنشاء إعلان',
        'listing.edit': 'تعديل الإعلان',
        'listing.delete': 'حذف الإعلان',
        'listing.bump': 'رفع الإعلان',
        'listing.bumpSuccess': 'تم رفع الإعلان بنجاح',
        'listing.bumpLimit': 'يمكنك رفع الإعلان مرة واحدة كل 24 ساعة',
        'listing.myListings': 'إعلاناتي',
        'listing.noListings': 'لا توجد إعلانات',
        'listing.seller': 'البائع',
        'listing.call': 'اتصال',
        'listing.chat': 'محادثة',
        'listing.favorite': 'حفظ',
        'listing.unfavorite': 'إزالة من المفضلة',
        'listing.report': 'إبلاغ',
        'listing.share': 'مشاركة',
        'listing.extraDetails': 'تفاصيل إضافية',

        // Filters
        'filter.search': 'بحث',
        'filter.searchPlaceholder': 'ابحث في الإعلانات...',
        'filter.filters': 'الفلاتر',
        'filter.sort': 'الترتيب',
        'filter.sortNewest': 'الأحدث',
        'filter.sortPriceLow': 'السعر: الأقل',
        'filter.sortPriceHigh': 'السعر: الأعلى',
        'filter.priceRange': 'نطاق السعر',
        'filter.minPrice': 'الحد الأدنى',
        'filter.maxPrice': 'الحد الأقصى',
        'filter.allCategories': 'جميع الفئات',
        'filter.allCities': 'جميع المدن',
        'filter.allConditions': 'جميع الحالات',
        'filter.apply': 'تطبيق',
        'filter.reset': 'إعادة تعيين',

        // Messages
        'message.conversations': 'المحادثات',
        'message.noConversations': 'لا توجد محادثات',
        'message.typeMessage': 'اكتب رسالة...',
        'message.send': 'إرسال',

        // Favorites
        'favorites.empty': 'لا توجد إعلانات محفوظة',
        'favorites.added': 'تمت الإضافة إلى المفضلة',
        'favorites.removed': 'تمت الإزالة من المفضلة',

        // Report
        'report.title': 'الإبلاغ عن الإعلان',
        'report.reason': 'سبب الإبلاغ',
        'report.notes': 'ملاحظات إضافية',
        'report.submit': 'إرسال',
        'report.success': 'تم إرسال الإبلاغ بنجاح',
        'report.spam': 'رسالة مزعجة',
        'report.inappropriate': 'محتوى غير لائق',
        'report.fraud': 'احتيال',
        'report.wrong_category': 'فئة خاطئة',
        'report.other': 'أخرى',

        // Account
        'account.profile': 'الملف الشخصي',
        'account.settings': 'الإعدادات',
        'account.language': 'اللغة',
        'account.arabic': 'العربية',
        'account.english': 'English',

        // Common
        'common.loading': 'جاري التحميل...',
        'common.error': 'حدث خطأ',
        'common.retry': 'إعادة المحاولة',
        'common.save': 'حفظ',
        'common.cancel': 'إلغاء',
        'common.confirm': 'تأكيد',
        'common.delete': 'حذف',
        'common.next': 'التالي',
        'common.back': 'رجوع',
        'common.done': 'تم',
        'common.yes': 'نعم',
        'common.no': 'لا',
        'common.ok': 'موافق',
        'common.success': 'نجاح',

        // Currency
        'currency.iqd': 'دينار عراقي',
        'currency.usd': 'دولار أمريكي',

        // Car attributes (sample)
        'attr.mileage_km': 'المسافة المقطوعة (كم)',
        'attr.model_year': 'سنة الصنع',
        'attr.transmission': 'ناقل الحركة',
        'attr.automatic': 'أوتوماتيك',
        'attr.manual': 'عادي',
    },
    en: {
        // App
        'app.name': 'Iraq Marketplace',

        // Auth
        'auth.login': 'Login',
        'auth.signup': 'Sign Up',
        'auth.logout': 'Logout',
        'auth.email': 'Email',
        'auth.password': 'Password',
        'auth.confirmPassword': 'Confirm Password',
        'auth.name': 'Name',
        'auth.phone': 'Phone Number',
        'auth.city': 'City',
        'auth.noAccount': "Don't have an account?",
        'auth.hasAccount': 'Already have an account?',
        'auth.loginError': 'Login failed',
        'auth.signupError': 'Sign up failed',

        // Navigation
        'nav.home': 'Home',
        'nav.create': 'Create',
        'nav.favorites': 'Favorites',
        'nav.messages': 'Messages',
        'nav.account': 'Account',

        // Listings
        'listing.title': 'Title',
        'listing.description': 'Description',
        'listing.price': 'Price',
        'listing.currency': 'Currency',
        'listing.category': 'Category',
        'listing.city': 'City',
        'listing.neighborhood': 'Neighborhood',
        'listing.condition': 'Condition',
        'listing.new': 'New',
        'listing.used': 'Used',
        'listing.negotiable': 'Negotiable',
        'listing.contactPhone': 'Contact Phone',
        'listing.contactChat': 'Chat Contact',
        'listing.images': 'Images',
        'listing.create': 'Create Listing',
        'listing.edit': 'Edit Listing',
        'listing.delete': 'Delete Listing',
        'listing.bump': 'Bump Listing',
        'listing.bumpSuccess': 'Listing bumped successfully',
        'listing.bumpLimit': 'You can bump once every 24 hours',
        'listing.myListings': 'My Listings',
        'listing.noListings': 'No listings found',
        'listing.seller': 'Seller',
        'listing.call': 'Call',
        'listing.chat': 'Chat',
        'listing.favorite': 'Save',
        'listing.unfavorite': 'Remove from favorites',
        'listing.report': 'Report',
        'listing.share': 'Share',
        'listing.extraDetails': 'Extra Details',

        // Filters
        'filter.search': 'Search',
        'filter.searchPlaceholder': 'Search listings...',
        'filter.filters': 'Filters',
        'filter.sort': 'Sort',
        'filter.sortNewest': 'Newest',
        'filter.sortPriceLow': 'Price: Low to High',
        'filter.sortPriceHigh': 'Price: High to Low',
        'filter.priceRange': 'Price Range',
        'filter.minPrice': 'Min Price',
        'filter.maxPrice': 'Max Price',
        'filter.allCategories': 'All Categories',
        'filter.allCities': 'All Cities',
        'filter.allConditions': 'All Conditions',
        'filter.apply': 'Apply',
        'filter.reset': 'Reset',

        // Messages
        'message.conversations': 'Conversations',
        'message.noConversations': 'No conversations yet',
        'message.typeMessage': 'Type a message...',
        'message.send': 'Send',

        // Favorites
        'favorites.empty': 'No saved listings',
        'favorites.added': 'Added to favorites',
        'favorites.removed': 'Removed from favorites',

        // Report
        'report.title': 'Report Listing',
        'report.reason': 'Reason',
        'report.notes': 'Additional Notes',
        'report.submit': 'Submit',
        'report.success': 'Report submitted successfully',
        'report.spam': 'Spam',
        'report.inappropriate': 'Inappropriate content',
        'report.fraud': 'Fraud',
        'report.wrong_category': 'Wrong category',
        'report.other': 'Other',

        // Account
        'account.profile': 'Profile',
        'account.settings': 'Settings',
        'account.language': 'Language',
        'account.arabic': 'العربية',
        'account.english': 'English',

        // Common
        'common.loading': 'Loading...',
        'common.error': 'An error occurred',
        'common.retry': 'Retry',
        'common.save': 'Save',
        'common.cancel': 'Cancel',
        'common.confirm': 'Confirm',
        'common.delete': 'Delete',
        'common.next': 'Next',
        'common.back': 'Back',
        'common.done': 'Done',
        'common.yes': 'Yes',
        'common.no': 'No',
        'common.ok': 'OK',
        'common.success': 'Success',

        // Currency
        'currency.iqd': 'Iraqi Dinar',
        'currency.usd': 'US Dollar',

        // Car attributes (sample)
        'attr.mileage_km': 'Mileage (km)',
        'attr.model_year': 'Model Year',
        'attr.transmission': 'Transmission',
        'attr.automatic': 'Automatic',
        'attr.manual': 'Manual',
    },
};

const STORAGE_KEY = '@app_language';

/**
 * Get translation for a key
 */
export function t(key: string, lang: Language): string {
    return translations[lang][key] || key;
}

/**
 * Check if language is RTL
 */
export function isRTL(lang: Language): boolean {
    return lang === 'ar';
}

/**
 * Apply RTL settings
 */
export function applyRTL(lang: Language): void {
    const rtl = isRTL(lang);
    if (I18nManager.isRTL !== rtl) {
        I18nManager.allowRTL(rtl);
        I18nManager.forceRTL(rtl);
        // Note: App needs to restart for RTL changes to take effect
    }
}

/**
 * Save language preference
 */
export async function saveLanguage(lang: Language): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEY, lang);
}

/**
 * Load saved language preference
 */
export async function loadLanguage(): Promise<Language> {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    return (saved as Language) || 'ar'; // Default to Arabic
}

export { translations };
