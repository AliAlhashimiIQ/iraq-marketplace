import React, { useEffect } from 'react';
import { StatusBar, I18nManager } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './src/context/AuthContext';
import { I18nProvider } from './src/context/I18nContext';
import { RootNavigator } from './src/navigation';

// Force RTL for Arabic (default)
I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

// Create a client
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 1000 * 60 * 5, // 5 minutes
            retry: 2,
        },
    },
});

export default function App() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaProvider>
                <QueryClientProvider client={queryClient}>
                    <I18nProvider>
                        <AuthProvider>
                            <StatusBar barStyle="dark-content" backgroundColor="#fff" />
                            <RootNavigator />
                        </AuthProvider>
                    </I18nProvider>
                </QueryClientProvider>
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
}
