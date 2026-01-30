import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, StatusBar, SafeAreaView, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native';
import api from '../services/api';
import SafeLinearGradient from '../components/SafeLinearGradient';
import { Theme } from '../styles/Theme';

const PatientHistory = ({ route, navigation }: any) => {
    const { patientId, name } = route.params;
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const fetchHistory = async (isRefresh = false) => {
        try {
            if (isRefresh) setRefreshing(true);
            else setLoading(true);
            const res = await api.get(`/patients/${patientId}`);
            setHistory(res.data.Visits || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const renderVisit = ({ item, index }: any) => (
        <View style={styles.timelineItem}>
            <View style={styles.timelineLeft}>
                <View style={[styles.timelineDot, { backgroundColor: item.emergency_flag ? '#DC3545' : '#5B3CD4' }]} />
                {index < history.length - 1 && <View style={styles.timelineLine} />}
            </View>
            <View style={styles.timelineRight}>
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
                        {item.emergency_flag === 1 && <View style={styles.emergencyBadge}><Text style={styles.emergencyBadgeText}>Emergency</Text></View>}
                    </View>

                    <View style={styles.vitalsRow}>
                        <View style={styles.vitalGroup}>
                            <Text style={styles.vitalLabel}>Fever</Text>
                            <Text style={styles.vitalVal}>{item.fever}°F</Text>
                        </View>
                        <View style={styles.vitalGroup}>
                            <Text style={styles.vitalLabel}>Pulse</Text>
                            <Text style={styles.vitalVal}>{item.pulse}</Text>
                        </View>
                        <View style={styles.vitalGroup}>
                            <Text style={styles.vitalLabel}>BP</Text>
                            <Text style={styles.vitalVal}>{item.bp}</Text>
                        </View>
                    </View>

                    {item.symptoms && (
                        <View style={styles.infoSection}>
                            <Text style={styles.infoLabel}>Symptoms:</Text>
                            <Text style={styles.infoText}>{item.symptoms}</Text>
                        </View>
                    )}

                    {item.prescription ? (
                        <View style={[styles.infoSection, styles.rxSection]}>
                            <Text style={[styles.infoLabel, { color: '#28A745' }]}>Rx Issued:</Text>
                            <Text style={styles.rxText}>{item.prescription}</Text>
                            {item.doctor_notes && <Text style={styles.docNotes}>Notes: {item.doctor_notes}</Text>}
                        </View>
                    ) : (
                        <View style={[styles.infoSection, styles.pendingSection]}>
                            <Text style={styles.pendingText}>No prescription issued yet</Text>
                        </View>
                    )}
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Theme.colors.primary[0]} />
            <SafeLinearGradient colors={Theme.colors.primary} style={styles.header}>
                <View style={styles.headerTop}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Text style={styles.backIcon}>←</Text>
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.headerTitle}>Medical History</Text>
                        <Text style={styles.headerSub}>Timeline for {name}</Text>
                    </View>
                </View>
            </SafeLinearGradient>

            <View style={styles.content}>
                {loading ? (
                    <View style={styles.center}>
                        <ActivityIndicator size="large" color="#5B3CD4" />
                    </View>
                ) : (
                    <FlatList
                        data={history}
                        keyExtractor={item => item.id.toString()}
                        renderItem={renderVisit}
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={() => fetchHistory(true)} colors={[Theme.colors.primary[0]]} />
                        }
                        contentContainerStyle={styles.list}
                        ListEmptyComponent={
                            <View style={styles.empty}>
                                <Text style={styles.emptyIcon}>📂</Text>
                                <Text style={styles.emptyText}>No previous visits found for this patient.</Text>
                            </View>
                        }
                    />
                )}
            </View>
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
    content: { flex: 1, marginTop: -20 },
    list: { padding: 20 },
    timelineItem: { flexDirection: 'row', marginBottom: 5 },
    timelineLeft: { width: 30, alignItems: 'center' },
    timelineDot: { width: 12, height: 12, borderRadius: 6, zIndex: 1 },
    timelineLine: { width: 2, flex: 1, backgroundColor: '#E0E0E0', marginTop: -5, marginBottom: -5 },
    timelineRight: { flex: 1, paddingBottom: 25 },
    card: { backgroundColor: '#fff', borderRadius: 20, padding: 20, elevation: 3, marginLeft: 5 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    date: { fontSize: 13, fontWeight: 'bold', color: '#1A1A2E' },
    emergencyBadge: { backgroundColor: 'rgba(220, 53, 69, 0.1)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
    emergencyBadgeText: { color: '#DC3545', fontSize: 10, fontWeight: 'bold' },
    vitalsRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#F8F9FE', padding: 12, borderRadius: 12, marginBottom: 15 },
    vitalGroup: { alignItems: 'center' },
    vitalLabel: { fontSize: 10, color: '#888', marginBottom: 2 },
    vitalVal: { fontSize: 14, fontWeight: 'bold', color: '#333' },
    infoSection: { marginBottom: 12 },
    infoLabel: { fontSize: 12, fontWeight: 'bold', color: '#1A1A2E', marginBottom: 4 },
    infoText: { fontSize: 13, color: '#666', lineHeight: 18 },
    rxSection: { backgroundColor: 'rgba(40, 167, 69, 0.05)', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(40, 167, 69, 0.1)' },
    rxText: { fontSize: 14, fontWeight: '600', color: '#28A745' },
    docNotes: { fontSize: 12, color: '#1A1A2E', marginTop: 5, fontStyle: 'italic' },
    pendingSection: { padding: 10, backgroundColor: '#fcfcfc', borderRadius: 10, borderStyle: 'dashed', borderWidth: 1, borderColor: '#eee' },
    pendingText: { fontSize: 12, color: '#AAA', textAlign: 'center' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    empty: { alignItems: 'center', marginTop: 100 },
    emptyIcon: { fontSize: 50, marginBottom: 15 },
    emptyText: { color: '#999', textAlign: 'center' }
});

export default PatientHistory;
