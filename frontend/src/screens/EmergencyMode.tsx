import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, StatusBar, SafeAreaView } from 'react-native';
import { triggerEmergencySMS } from '../services/smsService';
import SafeLinearGradient from '../components/SafeLinearGradient';
import { Theme } from '../styles/Theme';

const EmergencyMode = ({ route, navigation }: any) => {
    const { patient, vitals } = route.params;
    const [status, setStatus] = useState('ready'); // ready, sending, sent, failed

    const smsMessage = `EMERGENCY ALERT: Patient ${patient.name} (${patient.id}) in ${patient.village}. Vitals: Fever ${vitals.fever}°F, BP ${vitals.systolic}/${vitals.diastolic}, Pulse ${vitals.pulse}. Symptoms: ${vitals.symptoms?.length > 0 ? vitals.symptoms.join(', ') : 'None'}.`;

    const sendAlert = async () => {
        setStatus('sending');
        const success = await triggerEmergencySMS(patient, vitals);
        setStatus(success ? 'sent' : 'failed');
        if (!success) {
            Alert.alert("SMS Failed", "The automated SMS system encountered an error. Please try again or call the doctor directly.");
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#A71D2A" />
            <SafeLinearGradient colors={['#DC3545', '#A71D2A']} style={styles.background}>
                <View style={styles.header}>
                    <Text style={styles.alertIcon}>🚨</Text>
                    <Text style={styles.alertTitle}>CRITICAL ALERT</Text>
                    <Text style={styles.alertSub}>Immediate medical attention required</Text>
                </View>

                <View style={styles.card}>
                    <View style={styles.patientRow}>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>{patient.name[0]}</Text>
                        </View>
                        <View>
                            <Text style={styles.pName}>{patient.name}</Text>
                            <Text style={styles.pLoc}>📍 {patient.village}</Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.vitalsGrid}>
                        <View style={styles.vitalItem}>
                            <Text style={styles.vLabel}>Fever</Text>
                            <Text style={styles.vVal}>{vitals.fever}°F</Text>
                        </View>
                        <View style={styles.vDivider} />
                        <View style={styles.vitalItem}>
                            <Text style={styles.vLabel}>Pulse</Text>
                            <Text style={styles.vVal}>{vitals.pulse}</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.statusSection}>
                    {status === 'ready' ? (
                        <View style={styles.previewBox}>
                            <Text style={styles.previewLabel}>SMS PREVIEW (GSM):</Text>
                            <View style={styles.previewCard}>
                                <Text style={styles.previewText}>{smsMessage}</Text>
                            </View>
                            <TouchableOpacity style={styles.sendBtn} onPress={sendAlert}>
                                <Text style={styles.sendBtnText}>CONFIRM & SEND SMS</Text>
                            </TouchableOpacity>
                        </View>
                    ) : status === 'sending' ? (
                        <View style={styles.statusBox}>
                            <ActivityIndicator size="large" color="#fff" />
                            <Text style={styles.statusText}>Transmitting GSM Alert...</Text>
                        </View>
                    ) : status === 'sent' ? (
                        <View style={styles.statusBox}>
                            <Text style={styles.statusIcon}>✅</Text>
                            <Text style={styles.statusText}>Alert Transmitted Successfully</Text>
                        </View>
                    ) : (
                        <View style={styles.statusBox}>
                            <Text style={styles.statusIcon}>❌</Text>
                            <Text style={styles.statusText}>Transmission Failed</Text>
                            <TouchableOpacity style={styles.retryBtn} onPress={sendAlert}>
                                <Text style={styles.retryBtnText}>🔄 RETRY SENDING</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                <View style={styles.actions}>
                    <TouchableOpacity style={styles.callBtn} onPress={() => Alert.alert("Calling...", "Connecting to Doctor")}>
                        <Text style={styles.callText}>📞 CALL DOCTOR NOW</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.backBtn} onPress={() => navigation.navigate('MediatorDashboard')}>
                        <Text style={styles.backText}>Cancel & Dashboard</Text>
                    </TouchableOpacity>
                </View>
            </SafeLinearGradient>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#A71D2A' },
    background: { flex: 1, padding: 30, justifyContent: 'space-between' },
    header: { alignItems: 'center', marginTop: 40 },
    alertIcon: { fontSize: 60, marginBottom: 15 },
    alertTitle: { color: '#fff', fontSize: 28, fontWeight: 'bold', letterSpacing: 2 },
    alertSub: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginTop: 5 },
    card: { backgroundColor: '#fff', padding: 25, borderRadius: 25, elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20 },
    patientRow: { flexDirection: 'row', alignItems: 'center' },
    avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(220, 53, 69, 0.1)', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    avatarText: { fontSize: 22, fontWeight: 'bold', color: '#DC3545' },
    pName: { fontSize: 22, fontWeight: 'bold', color: '#1A1A2E' },
    pLoc: { fontSize: 14, color: '#666', marginTop: 2 },
    divider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 20 },
    vitalsGrid: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    vitalItem: { flex: 1, alignItems: 'center' },
    vLabel: { fontSize: 12, color: '#888', marginBottom: 5 },
    vVal: { fontSize: 20, fontWeight: 'bold', color: '#DC3545' },
    vDivider: { width: 1, height: 30, backgroundColor: '#F0F0F0' },
    statusSection: { alignItems: 'center', width: '100%' },
    previewBox: { width: '100%', alignItems: 'center' },
    previewLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: 'bold', marginBottom: 10, alignSelf: 'flex-start' },
    previewCard: { backgroundColor: 'rgba(0,0,0,0.2)', padding: 15, borderRadius: 15, marginBottom: 20, width: '100%' },
    previewText: { color: '#fff', fontSize: 14, fontStyle: 'italic', lineHeight: 20 },
    sendBtn: { backgroundColor: '#fff', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 30, elevation: 5 },
    sendBtnText: { color: '#DC3545', fontWeight: 'bold', fontSize: 16 },
    statusBox: { alignItems: 'center' },
    statusIcon: { fontSize: 40, marginBottom: 10 },
    statusText: { color: '#fff', fontSize: 16, fontWeight: '600' },
    retryBtn: { marginTop: 15, backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
    retryBtnText: { color: '#fff', fontWeight: 'bold' },
    actions: { marginBottom: 20 },
    callBtn: { backgroundColor: '#28A745', padding: 22, borderRadius: 18, alignItems: 'center', marginBottom: 20, elevation: 5 },
    callText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    backBtn: { padding: 10, alignItems: 'center' },
    backText: { color: '#fff', opacity: 0.7, fontSize: 16, fontWeight: '500' }
});

export default EmergencyMode;
