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
import { signUp } from '../../api/auth';
import { Input, Button, CityPicker } from '../../components';

const signupSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
    confirmPassword: z.string().min(6),
    phone: z.string().optional(),
    city: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
});

type SignupFormData = z.infer<typeof signupSchema>;

interface SignupScreenProps {
    navigation: any;
}

export function SignupScreen({ navigation }: SignupScreenProps) {
    const { t, isRTL } = useI18n();
    const [loading, setLoading] = useState(false);

    const { control, handleSubmit, formState: { errors }, setValue, watch } = useForm<SignupFormData>({
        resolver: zodResolver(signupSchema),
        defaultValues: {
            name: '',
            email: '',
            password: '',
            confirmPassword: '',
            phone: '',
            city: '',
        },
    });

    const cityValue = watch('city');

    const onSubmit = async (data: SignupFormData) => {
        setLoading(true);
        try {
            const { user, error } = await signUp(data.email, data.password, {
                name: data.name,
                phone: data.phone,
                city: data.city,
            });
            if (error) {
                Alert.alert(t('auth.signupError'), error.message);
            } else {
                Alert.alert(
                    t('common.success'),
                    isRTL ? 'تم إنشاء الحساب بنجاح. يرجى تسجيل الدخول.' : 'Account created successfully. Please log in.',
                    [{ text: t('common.ok'), onPress: () => navigation.navigate('Login') }]
                );
            }
        } catch (err: any) {
            Alert.alert(t('auth.signupError'), err.message);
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
                    <View className="flex-1 px-6 pt-8 pb-6">
                        {/* Header */}
                        <View className={`mb-8 ${isRTL ? 'items-end' : 'items-start'}`}>
                            <Text className="text-3xl font-bold text-primary-600">
                                {t('app.name')}
                            </Text>
                            <Text className="text-xl text-secondary-600 mt-2">
                                {t('auth.signup')}
                            </Text>
                        </View>

                        {/* Form */}
                        <View className="flex-1">
                            <Controller
                                control={control}
                                name="name"
                                render={({ field: { onChange, onBlur, value } }) => (
                                    <Input
                                        label={t('auth.name')}
                                        placeholder={isRTL ? 'الاسم الكامل' : 'Full name'}
                                        value={value}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        error={errors.name?.message}
                                        required
                                    />
                                )}
                            />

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
                                        required
                                    />
                                )}
                            />

                            <Controller
                                control={control}
                                name="phone"
                                render={({ field: { onChange, onBlur, value } }) => (
                                    <Input
                                        label={t('auth.phone')}
                                        placeholder="07XX XXX XXXX"
                                        value={value}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        error={errors.phone?.message}
                                        keyboardType="phone-pad"
                                    />
                                )}
                            />

                            <View className="mb-4">
                                <Text className={`text-secondary-700 font-medium mb-2 ${isRTL ? 'text-right' : ''}`}>
                                    {t('auth.city')}
                                </Text>
                                <CityPicker
                                    value={cityValue}
                                    onChange={(city) => setValue('city', city)}
                                />
                            </View>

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
                                        required
                                    />
                                )}
                            />

                            <Controller
                                control={control}
                                name="confirmPassword"
                                render={({ field: { onChange, onBlur, value } }) => (
                                    <Input
                                        label={t('auth.confirmPassword')}
                                        placeholder="••••••••"
                                        value={value}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        error={errors.confirmPassword?.message}
                                        secureTextEntry
                                        required
                                    />
                                )}
                            />

                            <View className="mt-6">
                                <Button
                                    title={t('auth.signup')}
                                    onPress={handleSubmit(onSubmit)}
                                    loading={loading}
                                    fullWidth
                                    size="lg"
                                />
                            </View>
                        </View>

                        {/* Footer */}
                        <View className={`flex-row justify-center mt-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
                            <Text className="text-secondary-600">{t('auth.hasAccount')} </Text>
                            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                                <Text className="text-primary-600 font-semibold">
                                    {t('auth.login')}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
