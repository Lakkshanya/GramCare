import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, StatusBar, SafeAreaView, Switch } from 'react-native';
import db from '../services/database';
import { v4 as uuidv4 } from 'uuid';
import SafeLinearGradient from '../components/SafeLinearGradient';
import { Theme } from '../styles/Theme';
import { store } from '../redux/store';

const HealthDataEntry = ({ route, navigation }: any) => {
    const { patient } = route.params;
    const [form, setForm] = useState({
        fever: '', systolic: '', diastolic: '', pulse: '', symptoms: [] as string[], notes: '', emergency: false
    });

    const symptomsList = ['Fever', 'Cough', 'Breathlessness', 'Fatigue', 'Pain', 'Nausea', 'Diarrhea', 'Dizziness'];

    const toggleSymptom = (s: string) => {
        setForm(f => ({
            ...f,
            symptoms: f.symptoms.includes(s)
                ? f.symptoms.filter(item => item !== s)
                : [...f.symptoms, s]
        }));
    };

    const checkCritical = () => {
        const fever = parseFloat(form.fever);
        const sys = parseInt(form.systolic);
        const dia = parseInt(form.diastolic);
        const pulse = parseInt(form.pulse);

        if (fever > 103 || sys > 160 || dia > 100 || pulse < 50 || pulse > 120) {
            return true;
        }
        return false;
    };

    const isCritical = checkCritical();

    const handleSave = () => {
        const id = uuidv4();
        const mediatorId = store.getState().auth.user?.id;
        const visitType = form.emergency || isCritical ? 'EMERGENCY' : 'NORMAL';
        const bpString = `${form.systolic}/${form.diastolic}`;

        db.transaction((tx: any) => {
            tx.executeSql(
                'INSERT INTO visits (id, patient_id, mediator_id, visit_type, fever, bp, pulse, symptoms, notes, is_synced, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [id, patient.id, mediatorId, visitType, parseFloat(form.fever), bpString, parseInt(form.pulse), form.symptoms.join(', '), form.notes, 0, new Date().toISOString()],
                () => {
                    if (visitType === 'EMERGENCY') {
                        navigation.navigate('EmergencyMode', { patient, vitals: form });
                    } else {
                        navigation.navigate('MediatorDashboard');
                    }
                }
            );
        });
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
                        <Text style={styles.headerTitle}>New Visit Record</Text>
                        <Text style={styles.headerSub}>Patient: {patient.name}</Text>
                    </View>
                </View>
            </SafeLinearGradient>

            <ScrollView contentContainerStyle={styles.scroll}>
                <View style={styles.formView}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Body Temperature (°F) / Fever</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g. 98.6"
                            keyboardType="numeric"
                            value={form.fever}
                            onChangeText={t => setForm({ ...form, fever: t })}
                        />
                    </View>

                    <View style={styles.row}>
                        <View style={[styles.inputGroup, { width: '48%' }]}>
                            <Text style={styles.label}>BP (Systolic)</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="120"
                                keyboardType="numeric"
                                value={form.systolic}
                                onChangeText={t => setForm({ ...form, systolic: t })}
                            />
                        </View>
                        <View style={[styles.inputGroup, { width: '48%' }]}>
                            <Text style={styles.label}>BP (Diastolic)</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="80"
                                keyboardType="numeric"
                                value={form.diastolic}
                                onChangeText={t => setForm({ ...form, diastolic: t })}
                            />
                        </View>
                    </View>

                    <View style={styles.row}>
                        <View style={[styles.inputGroup, { width: '100%' }]}>
                            <Text style={styles.label}>Pulse Rate</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="72"
                                keyboardType="numeric"
                                value={form.pulse}
                                onChangeText={t => setForm({ ...form, pulse: t })}
                            />
                        </View>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Select Symptoms</Text>
                        <View style={styles.chipRow}>
                            {symptomsList.map(s => (
                                <TouchableOpacity
                                    key={s}
                                    style={[styles.chip, form.symptoms.includes(s) && styles.chipActive]}
                                    onPress={() => toggleSymptom(s)}
                                >
                                    <Text style={[styles.chipText, form.symptoms.includes(s) && styles.chipTextActive]}>{s}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Additional Notes</Text>
                        <TextInput
                            style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
                            placeholder="Describe any other details..."
                            multiline
                            value={form.notes}
                            onChangeText={t => setForm({ ...form, notes: t })}
                        />
                    </View>

                    {isCritical && (
                        <View style={styles.criticalAlert}>
                            <Text style={styles.criticalTitle}>⚠️ CRITICAL VITALS DETECTED</Text>
                            <Text style={styles.criticalMsg}>Vitals are outside normal range. High priority alert recommended.</Text>
                        </View>
                    )}

                    <View style={styles.emergencyToggle}>
                        <View>
                            <Text style={styles.toggleTitle}>Critical Emergency?</Text>
                            <Text style={styles.toggleSub}>This will trigger immediate SMS alerts</Text>
                        </View>
                        <Switch
                            value={form.emergency}
                            onValueChange={v => setForm({ ...form, emergency: v })}
                            trackColor={{ false: '#767577', true: '#DC3545' }}
                        />
                    </View>

                    <TouchableOpacity style={styles.submitBtnWrapper} onPress={handleSave}>
                        <SafeLinearGradient colors={form.emergency ? ['#dc3545', '#a71d2a'] : Theme.colors.button} style={styles.submitBtn}>
                            <Text style={styles.submitBtnText}>{form.emergency ? 'SEND EMERGENCY ALERT' : 'Save Health Record'}</Text>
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
    formView: { backgroundColor: '#fff', borderRadius: 25, padding: 20, elevation: 3, marginTop: -20 },
    inputGroup: { marginBottom: 18 },
    label: { fontSize: 13, color: '#888', marginBottom: 8, fontWeight: '500' },
    input: { backgroundColor: '#F8F9FE', borderRadius: 12, padding: 15, fontSize: 16, color: '#1A1A2E', borderWidth: 1, borderColor: '#F0F0F0' },
    row: { flexDirection: 'row', justifyContent: 'space-between' },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 5 },
    chip: { backgroundColor: '#F8F9FE', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, marginRight: 10, marginBottom: 10, borderWidth: 1, borderColor: '#F0F0F0' },
    chipActive: { backgroundColor: 'rgba(91, 60, 212, 0.1)', borderColor: '#5B3CD4' },
    chipText: { fontSize: 13, color: '#666' },
    chipTextActive: { color: '#5B3CD4', fontWeight: 'bold' },
    criticalAlert: { backgroundColor: '#FFF5F5', padding: 15, borderRadius: 15, marginBottom: 20, borderWidth: 1, borderColor: '#FEB2B2' },
    criticalTitle: { color: '#C53030', fontWeight: 'bold', fontSize: 14, marginBottom: 4 },
    criticalMsg: { color: '#9B2C2C', fontSize: 12 },
    emergencyToggle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(220, 53, 69, 0.05)', padding: 15, borderRadius: 15, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(220, 53, 69, 0.1)' },
    toggleTitle: { fontSize: 15, fontWeight: 'bold', color: '#DC3545' },
    toggleSub: { fontSize: 11, color: '#666', marginTop: 2 },
    submitBtnWrapper: { borderRadius: 15, overflow: 'hidden', elevation: 5 },
    submitBtn: { padding: 18, alignItems: 'center' },
    submitBtnText: { color: '#fff', fontSize: 17, fontWeight: 'bold' }
});

export default HealthDataEntry;
