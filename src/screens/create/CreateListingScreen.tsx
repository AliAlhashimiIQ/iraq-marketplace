import React, { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Alert,
    TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useI18n } from '../../context/I18nContext';
import { useAuth } from '../../context/AuthContext';
import { useCreateListing } from '../../hooks/useListings';
import { uploadListingImage } from '../../api/storage';
import {
    Input,
    Button,
    CategoryPicker,
    CityPicker,
    ImagePickerGrid,
} from '../../components';
import { CONDITIONS, CURRENCIES } from '../../lib/constants';
import type { Currency, Condition } from '../../types';

const listingSchema = z.object({
    title: z.string().min(3),
    description: z.string().optional(),
    price: z.number().min(0),
    currency: z.enum(['IQD', 'USD']),
    category_id: z.number().optional(),
    city: z.string().min(1),
    neighborhood: z.string().optional(),
    condition: z.enum(['new', 'used']).optional(),
    negotiable: z.boolean().optional(),
    contact_phone: z.string().optional(),
    contact_chat: z.boolean().optional(),
    extra_details: z.string().optional(),
});

type ListingFormData = z.infer<typeof listingSchema>;

export function CreateListingScreen({ navigation }: { navigation: any }) {
    const { t, language, isRTL } = useI18n();
    const { user } = useAuth();
    const createListing = useCreateListing();
    const [images, setImages] = useState<string[]>([]);
    const [uploading, setUploading] = useState(false);

    const { control, handleSubmit, formState: { errors }, setValue, watch } = useForm<ListingFormData>({
        resolver: zodResolver(listingSchema),
        defaultValues: {
            title: '',
            description: '',
            price: 0,
            currency: 'IQD',
            city: '',
            negotiable: false,
            contact_chat: true,
        },
    });

    const cityValue = watch('city');
    const categoryValue = watch('category_id');
    const currencyValue = watch('currency');
    const conditionValue = watch('condition');

    const onSubmit = async (data: ListingFormData) => {
        if (!user) return;
        if (images.length === 0) {
            Alert.alert(isRTL ? 'خطأ' : 'Error', isRTL ? 'يرجى إضافة صورة واحدة على الأقل' : 'Please add at least one image');
            return;
        }

        setUploading(true);
        try {
            // Create listing first
            const result = await createListing.mutateAsync(data);
            if (!result?.id) throw new Error('Failed to create listing');

            // Upload images
            for (let i = 0; i < images.length; i++) {
                await uploadListingImage(result.id, images[i], i);
            }

            Alert.alert(t('common.success'), isRTL ? 'تم إنشاء الإعلان بنجاح' : 'Listing created successfully');
            navigation.goBack();
        } catch (error: any) {
            Alert.alert(t('common.error'), error.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
                <ScrollView className="flex-1 px-4 py-4" keyboardShouldPersistTaps="handled">
                    <Text className={`text-2xl font-bold text-secondary-800 mb-6 ${isRTL ? 'text-right' : ''}`}>
                        {t('listing.create')}
                    </Text>

                    {/* Images */}
                    <View className="mb-6">
                        <ImagePickerGrid images={images} onImagesChange={setImages} />
                    </View>

                    {/* Title */}
                    <Controller
                        control={control}
                        name="title"
                        render={({ field: { onChange, value } }) => (
                            <Input
                                label={t('listing.title')}
                                value={value}
                                onChangeText={onChange}
                                error={errors.title?.message}
                                required
                            />
                        )}
                    />

                    {/* Description */}
                    <Controller
                        control={control}
                        name="description"
                        render={({ field: { onChange, value } }) => (
                            <View className="mb-4">
                                <Text className={`text-secondary-700 font-medium mb-2 ${isRTL ? 'text-right' : ''}`}>
                                    {t('listing.description')}
                                </Text>
                                <TextInput
                                    value={value}
                                    onChangeText={onChange}
                                    multiline
                                    numberOfLines={4}
                                    className={`bg-secondary-100 border border-secondary-200 rounded-xl px-4 py-3 ${isRTL ? 'text-right' : ''}`}
                                    placeholderTextColor="#94a3b8"
                                    textAlignVertical="top"
                                />
                            </View>
                        )}
                    />

                    {/* Price & Currency */}
                    <View className={`flex-row gap-4 mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                        <View className="flex-1">
                            <Controller
                                control={control}
                                name="price"
                                render={({ field: { onChange, value } }) => (
                                    <Input
                                        label={t('listing.price')}
                                        value={value?.toString() || ''}
                                        onChangeText={(text) => onChange(parseFloat(text) || 0)}
                                        keyboardType="numeric"
                                        error={errors.price?.message}
                                        required
                                    />
                                )}
                            />
                        </View>
                        <View className="w-32">
                            <Text className={`text-secondary-700 font-medium mb-2 ${isRTL ? 'text-right' : ''}`}>
                                {t('listing.currency')}
                            </Text>
                            <View className="flex-row gap-2">
                                {CURRENCIES.map((curr) => (
                                    <Button
                                        key={curr.value}
                                        title={curr.symbol}
                                        onPress={() => setValue('currency', curr.value as Currency)}
                                        variant={currencyValue === curr.value ? 'primary' : 'outline'}
                                        size="sm"
                                    />
                                ))}
                            </View>
                        </View>
                    </View>

                    {/* Category */}
                    <View className="mb-4">
                        <Text className={`text-secondary-700 font-medium mb-2 ${isRTL ? 'text-right' : ''}`}>
                            {t('listing.category')}
                        </Text>
                        <CategoryPicker
                            value={categoryValue}
                            onChange={(id) => setValue('category_id', id)}
                        />
                    </View>

                    {/* City */}
                    <View className="mb-4">
                        <Text className={`text-secondary-700 font-medium mb-2 ${isRTL ? 'text-right' : ''}`}>
                            {t('listing.city')} <Text className="text-red-500">*</Text>
                        </Text>
                        <CityPicker
                            value={cityValue}
                            onChange={(city) => setValue('city', city)}
                        />
                    </View>

                    {/* Condition */}
                    <View className="mb-4">
                        <Text className={`text-secondary-700 font-medium mb-2 ${isRTL ? 'text-right' : ''}`}>
                            {t('listing.condition')}
                        </Text>
                        <View className="flex-row gap-2">
                            {CONDITIONS.map((cond) => (
                                <Button
                                    key={cond.value}
                                    title={language === 'ar' ? cond.label_ar : cond.label_en}
                                    onPress={() => setValue('condition', cond.value as Condition)}
                                    variant={conditionValue === cond.value ? 'primary' : 'outline'}
                                    size="sm"
                                />
                            ))}
                        </View>
                    </View>

                    {/* Extra Details (simple textarea for MVP) */}
                    <Controller
                        control={control}
                        name="extra_details"
                        render={({ field: { onChange, value } }) => (
                            <View className="mb-4">
                                <Text className={`text-secondary-700 font-medium mb-2 ${isRTL ? 'text-right' : ''}`}>
                                    {t('listing.extraDetails')}
                                </Text>
                                <TextInput
                                    value={value}
                                    onChangeText={onChange}
                                    placeholder={isRTL ? 'مثال: سنة الصنع، المسافة المقطوعة، إلخ' : 'e.g., Model year, mileage, etc.'}
                                    multiline
                                    numberOfLines={3}
                                    className={`bg-secondary-100 border border-secondary-200 rounded-xl px-4 py-3 ${isRTL ? 'text-right' : ''}`}
                                    placeholderTextColor="#94a3b8"
                                    textAlignVertical="top"
                                />
                            </View>
                        )}
                    />

                    {/* Submit */}
                    <View className="mt-6 mb-8">
                        <Button
                            title={t('listing.create')}
                            onPress={handleSubmit(onSubmit)}
                            loading={uploading || createListing.isPending}
                            fullWidth
                            size="lg"
                        />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
