import React, { useState } from 'react';
import {
    View,
    Text,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useI18n } from '../../context/I18nContext';
import { signIn } from '../../api/auth';
import { Input, Button } from '../../components';

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface LoginScreenProps {
    navigation: any;
}

export function LoginScreen({ navigation }: LoginScreenProps) {
    const { t, isRTL } = useI18n();
    const [loading, setLoading] = useState(false);

    const { control, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: '',
            password: '',
        },
    });

    const onSubmit = async (data: LoginFormData) => {
        setLoading(true);
        try {
            const { user, error } = await signIn(data.email, data.password);
            if (error) {
                Alert.alert(t('auth.loginError'), error.message);
            }
            // Auth context will handle navigation
        } catch (err: any) {
            Alert.alert(t('auth.loginError'), err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <ScrollView
                    className="flex-1"
                    contentContainerStyle={{ flexGrow: 1 }}
                    keyboardShouldPersistTaps="handled"
                >
                    <View className="flex-1 px-6 pt-12 pb-6">
                        {/* Header */}
                        <View className={`mb-12 ${isRTL ? 'items-end' : 'items-start'}`}>
                            <Text className="text-3xl font-bold text-primary-600">
                                {t('app.name')}
                            </Text>
                            <Text className="text-xl text-secondary-600 mt-2">
                                {t('auth.login')}
                            </Text>
                        </View>

                        {/* Form */}
                        <View className="flex-1">
                            <Controller
                                control={control}
                                name="email"
                                render={({ field: { onChange, onBlur, value } }) => (
                                    <Input
                                        label={t('auth.email')}
                                        placeholder="email@example.com"
                                        value={value}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        error={errors.email?.message}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        autoComplete="email"
                                    />
                                )}
                            />

                            <Controller
                                control={control}
                                name="password"
                                render={({ field: { onChange, onBlur, value } }) => (
                                    <Input
                                        label={t('auth.password')}
                                        placeholder="••••••••"
                                        value={value}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        error={errors.password?.message}
                                        secureTextEntry
                                        autoComplete="password"
                                    />
                                )}
                            />

                            <View className="mt-6">
                                <Button
                                    title={t('auth.login')}
                                    onPress={handleSubmit(onSubmit)}
                                    loading={loading}
                                    fullWidth
                                    size="lg"
                                />
                            </View>
                        </View>

                        {/* Footer */}
                        <View className={`flex-row justify-center mt-8 ${isRTL ? 'flex-row-reverse' : ''}`}>
                            <Text className="text-secondary-600">{t('auth.noAccount')} </Text>
                            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                                <Text className="text-primary-600 font-semibold">
                                    {t('auth.signup')}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
