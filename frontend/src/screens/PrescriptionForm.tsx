import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, StatusBar, SafeAreaView, ActivityIndicator } from 'react-native';
import api from '../services/api';
import SafeLinearGradient from '../components/SafeLinearGradient';
import { Theme } from '../styles/Theme';

const PrescriptionForm = ({ route, navigation }: any) => {
    const { visit } = route.params;
    const [notes, setNotes] = useState('');
    const [advice, setAdvice] = useState('');
    const [meds, setMeds] = useState([] as { name: string, dose: string }[]);
    const [loading, setLoading] = useState(false);

    const commonMeds = ['Paracetamol', 'Amoxicillin', 'Cetirizine', 'ORS', 'Iron Tablet', 'Albendazole', 'Metformin'];

    const toggleMed = (m: string) => {
        if (meds.find(item => item.name === m)) {
            setMeds(meds.filter(item => item.name !== m));
        } else {
            setMeds([...meds, { name: m, dose: '1-0-1' }]);
        }
    };

    const updateDose = (name: string, dose: string) => {
        setMeds(meds.map(m => m.name === name ? { ...m, dose } : m));
    };

    const handleSubmit = async () => {
        if (!notes || meds.length === 0) return;
        try {
            setLoading(true);
            const prescriptionString = meds.map(m => `${m.name} (${m.dose})`).join(', ');
            await api.put(`/visits/${visit.id}/prescription`, {
                prescription: prescriptionString,
                advice: advice
            });
            navigation.goBack();
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Theme.colors.primary[0]} />
            <SafeLinearGradient colors={Theme.colors.primary} style={styles.header}>
                <View style={styles.headerTop}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Text style={styles.backIcon}>←</Text>
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.headerTitle}>Issue Prescription</Text>
                        <Text style={styles.headerSub}>Responding to alert for {visit.Patient?.name}</Text>
                    </View>
                </View>
            </SafeLinearGradient>

            <ScrollView contentContainerStyle={styles.scroll}>
                <View style={styles.vitalsCard}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle}>Current Vitals</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('PatientHistory', { patientId: visit.patient_id, name: visit.Patient?.name })}>
                            <Text style={styles.historyLink}>View History →</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.vitalsRow}>
                        <View style={styles.vitalBox}>
                            <Text style={styles.vitalLabel}>Fever</Text>
                            <Text style={styles.vitalValue}>{visit.fever}°F</Text>
                        </View>
                        <View style={styles.vitalBox}>
                            <Text style={styles.vitalLabel}>Pulse</Text>
                            <Text style={styles.vitalValue}>{visit.pulse}</Text>
                        </View>
                        <View style={styles.vitalBox}>
                            <Text style={styles.vitalLabel}>BP</Text>
                            <Text style={styles.vitalValue}>{visit.bp}</Text>
                        </View>
                    </View>
                    <View style={styles.symptomsBox}>
                        <Text style={styles.symptomsLabel}>Reported Symptoms:</Text>
                        <Text style={styles.symptomsText}>{visit.symptoms || 'No symptoms reported'}</Text>
                    </View>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>General Advice</Text>
                        <TextInput
                            style={[styles.input, { height: 100 }]}
                            placeholder="Type your medical advice..."
                            multiline
                            value={advice}
                            onChangeText={setAdvice}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Select Medications</Text>
                        <View style={styles.chipRow}>
                            {commonMeds.map(m => (
                                <TouchableOpacity
                                    key={m}
                                    style={[styles.chip, meds.find(item => item.name === m) && styles.chipActive]}
                                    onPress={() => toggleMed(m)}
                                >
                                    <Text style={[styles.chipText, meds.find(item => item.name === m) && styles.chipTextActive]}>{m}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {meds.length > 0 && (
                        <View style={styles.medList}>
                            <Text style={styles.label}>Set Dosage (Morning - Afternoon - Evening)</Text>
                            {meds.map(m => (
                                <View key={m.name} style={styles.medItem}>
                                    <Text style={styles.medName}>{m.name}</Text>
                                    <View style={styles.doseSelectors}>
                                        {['1-0-1', '1-1-1', '0-0-1', '1-0-0'].map(d => (
                                            <TouchableOpacity
                                                key={d}
                                                style={[styles.doseBtn, m.dose === d && styles.doseBtnActive]}
                                                onPress={() => updateDose(m.name, d)}
                                            >
                                                <Text style={[styles.doseText, m.dose === d && styles.doseTextActive]}>{d}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </View>
                            ))}
                        </View>
                    )}

                    <TouchableOpacity
                        style={styles.submitBtnWrapper}
                        onPress={handleSubmit}
                        disabled={loading}
                    >
                        <SafeLinearGradient colors={Theme.colors.button} style={styles.submitBtn}>
                            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Confirm & Issue Prescription</Text>}
                        </SafeLinearGradient>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FE' },
    header: { padding: 25, paddingBottom: 40, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
    headerTop: { flexDirection: 'row', alignItems: 'center' },
    backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    backIcon: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
    headerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
    headerSub: { color: 'rgba(255,255,255,0.7)', marginTop: 2, fontSize: 13 },
    scroll: { padding: 20 },
    vitalsCard: { backgroundColor: '#fff', borderRadius: 20, padding: 20, elevation: 3, marginTop: -20, marginBottom: 20 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#1A1A2E' },
    historyLink: { color: '#5B3CD4', fontSize: 13, fontWeight: 'bold' },
    vitalsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
    vitalBox: { alignItems: 'center', flex: 1 },
    vitalLabel: { fontSize: 11, color: '#888', marginBottom: 4 },
    vitalValue: { fontSize: 16, fontWeight: 'bold', color: '#1A1A2E' },
    symptomsBox: { borderTopWidth: 1, borderTopColor: '#F0F0F0', paddingTop: 12 },
    symptomsLabel: { fontSize: 12, color: '#888', marginBottom: 4 },
    symptomsText: { fontSize: 14, color: '#333', lineHeight: 20 },
    form: { backgroundColor: '#fff', borderRadius: 20, padding: 20, elevation: 3 },
    inputGroup: { marginBottom: 18 },
    label: { fontSize: 13, color: '#888', marginBottom: 8, fontWeight: '500' },
    input: { backgroundColor: '#F8F9FE', borderRadius: 12, padding: 15, fontSize: 16, color: '#1A1A2E', borderWidth: 1, borderColor: '#F0F0F0', textAlignVertical: 'top' },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 5 },
    chip: { backgroundColor: '#F8F9FE', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, marginRight: 10, marginBottom: 10, borderWidth: 1, borderColor: '#F0F0F0' },
    chipActive: { backgroundColor: 'rgba(91, 60, 212, 0.1)', borderColor: '#5B3CD4' },
    chipText: { fontSize: 13, color: '#666' },
    chipTextActive: { color: '#5B3CD4', fontWeight: 'bold' },
    medList: { marginTop: 10 },
    medItem: { backgroundColor: '#F8F9FE', padding: 15, borderRadius: 15, marginBottom: 15 },
    medName: { fontSize: 15, fontWeight: 'bold', color: '#1A1A2E', marginBottom: 10 },
    doseSelectors: { flexDirection: 'row', justifyContent: 'space-between' },
    doseBtn: { backgroundColor: '#fff', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: '#F0F0F0' },
    doseBtnActive: { backgroundColor: '#5B3CD4', borderColor: '#5B3CD4' },
    doseText: { fontSize: 12, color: '#666' },
    doseTextActive: { color: '#fff', fontWeight: 'bold' },
    submitBtnWrapper: { marginTop: 10, borderRadius: 15, overflow: 'hidden', elevation: 5 },
    submitBtn: { padding: 18, alignItems: 'center' },
    submitBtnText: { color: '#fff', fontSize: 17, fontWeight: 'bold' }
});

export default PrescriptionForm;
