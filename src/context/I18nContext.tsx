import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { I18nManager } from 'react-native';
import { Language, t as translate, loadLanguage, saveLanguage, applyRTL } from '../lib/i18n';

interface I18nContextType {
    language: Language;
    isRTL: boolean;
    t: (key: string) => string;
    setLanguage: (lang: Language) => Promise<void>;
}

const I18nContext = createContext<I18nContextType>({
    language: 'ar',
    isRTL: true,
    t: (key) => key,
    setLanguage: async () => { },
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
    const [language, setLang] = useState<Language>('ar');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Load saved language on mount
        loadLanguage().then((lang) => {
            setLang(lang);
            applyRTL(lang);
            setLoading(false);
        });
    }, []);

    const t = useCallback(
        (key: string) => translate(key, language),
        [language]
    );

    const setLanguage = useCallback(async (lang: Language) => {
        setLang(lang);
        await saveLanguage(lang);
        applyRTL(lang);
        // Note: Full RTL change requires app restart
    }, []);

    const isRTL = language === 'ar';

    if (loading) {
        return null; // Or a loading spinner
    }

    return (
        <I18nContext.Provider
            value={{
                language,
                isRTL,
                t,
                setLanguage,
            }}
        >
            {children}
        </I18nContext.Provider>
    );
}

export function useI18n() {
    const context = useContext(I18nContext);
    if (!context) {
        throw new Error('useI18n must be used within an I18nProvider');
    }
    return context;
}
