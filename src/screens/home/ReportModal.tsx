import React, { useState } from 'react';
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    TextInput,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '../../context/I18nContext';
import { useAuth } from '../../context/AuthContext';
import { createReport } from '../../api/reports';
import { Button } from '../../components';
import { REPORT_REASONS } from '../../lib/constants';

interface ReportModalProps {
    visible: boolean;
    onClose: () => void;
    listingId: string;
}

export function ReportModal({ visible, onClose, listingId }: ReportModalProps) {
    const { t, language, isRTL } = useI18n();
    const { user } = useAuth();
    const [selectedReason, setSelectedReason] = useState('');
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!selectedReason) {
            Alert.alert(
                isRTL ? 'خطأ' : 'Error',
                isRTL ? 'يرجى اختيار سبب الإبلاغ' : 'Please select a reason'
            );
            return;
        }

        if (!user) {
            Alert.alert(
                isRTL ? 'تسجيل الدخول مطلوب' : 'Login Required',
                isRTL ? 'يرجى تسجيل الدخول للإبلاغ' : 'Please login to report'
            );
            return;
        }

        setLoading(true);
        try {
            await createReport(user.id, listingId, selectedReason, notes);
            Alert.alert(t('common.success'), t('report.success'));
            onClose();
            setSelectedReason('');
            setNotes('');
        } catch (error: any) {
            Alert.alert(t('common.error'), error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent
            onRequestClose={onClose}
        >
            <View className="flex-1 bg-black/50 justify-end">
                <View className="bg-white rounded-t-3xl p-6">
                    {/* Header */}
                    <View className={`flex-row items-center justify-between mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
                        <Text className="text-xl font-semibold text-secondary-800">
                            {t('report.title')}
                        </Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color="#64748b" />
                        </TouchableOpacity>
                    </View>

                    {/* Reasons */}
                    <View className="mb-6">
                        <Text className={`text-secondary-700 font-medium mb-3 ${isRTL ? 'text-right' : ''}`}>
                            {t('report.reason')}
                        </Text>
                        {REPORT_REASONS.map((reason) => (
                            <TouchableOpacity
                                key={reason.value}
                                onPress={() => setSelectedReason(reason.value)}
                                className={`flex-row items-center py-3 border-b border-secondary-100 ${isRTL ? 'flex-row-reverse' : ''}`}
                            >
                                <Ionicons
                                    name={selectedReason === reason.value ? 'radio-button-on' : 'radio-button-off'}
                                    size={20}
                                    color={selectedReason === reason.value ? '#2563eb' : '#94a3b8'}
                                />
                                <Text className={`text-secondary-700 ${isRTL ? 'mr-3' : 'ml-3'}`}>
                                    {language === 'ar' ? reason.label_ar : reason.label_en}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Notes */}
                    <View className="mb-6">
                        <Text className={`text-secondary-700 font-medium mb-2 ${isRTL ? 'text-right' : ''}`}>
                            {t('report.notes')}
                        </Text>
                        <TextInput
                            value={notes}
                            onChangeText={setNotes}
                            placeholder={isRTL ? 'ملاحظات إضافية (اختياري)' : 'Additional notes (optional)'}
                            multiline
                            numberOfLines={4}
                            className={`bg-secondary-100 rounded-xl p-4 text-secondary-800 ${isRTL ? 'text-right' : ''}`}
                            placeholderTextColor="#94a3b8"
                            textAlignVertical="top"
                        />
                    </View>

                    {/* Submit */}
                    <Button
                        title={t('report.submit')}
                        onPress={handleSubmit}
                        loading={loading}
                        fullWidth
                        size="lg"
                    />
                </View>
            </View>
        </Modal>
    );
}
