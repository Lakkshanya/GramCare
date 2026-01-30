import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, StatusBar, SafeAreaView } from 'react-native';
import api from '../services/api';
import SafeLinearGradient from '../components/SafeLinearGradient';
import { Theme } from '../styles/Theme';

const DoctorDashboard = ({ navigation }: any) => {
    const [alerts, setAlerts] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState<'All' | 'Emergency' | 'Pending'>('All');

    const stats = {
        total: alerts.length,
        emergency: alerts.filter(a => a.visit_type === 'EMERGENCY').length,
        pending: alerts.filter(a => a.visit_type === 'NORMAL').length
    };

    const fetchAlerts = async () => {
        try {
            setRefreshing(true);
            const res = await api.get('/visits/pending');
            setAlerts(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchAlerts();
    }, []);

    const filteredAlerts = alerts.filter(a => {
        if (filter === 'All') return true;
        if (filter === 'Emergency') return a.visit_type === 'EMERGENCY';
        return a.visit_type === 'NORMAL';
    });

    const renderAlert = ({ item }: any) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('PrescriptionForm', { visit: item })}
        >
            <View style={styles.cardHeader}>
                <View>
                    <Text style={styles.patientName}>{item.Patient?.name || 'Unknown'}</Text>
                    <Text style={styles.patientInfo}>{item.Patient?.village} • {item.Patient?.age}y • {item.Patient?.gender}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: item.visit_type === 'EMERGENCY' ? '#dc3545' : '#ffc107' }]}>
                    <Text style={styles.badgeText}>{item.visit_type === 'EMERGENCY' ? 'EMERGENCY' : 'PENDING'}</Text>
                </View>
            </View>

            <View style={styles.vitalsRow}>
                <View style={styles.vitalItem}>
                    <Text style={styles.vitalLabel}>Fever</Text>
                    <Text style={[styles.vitalValue, item.fever > 101 && styles.critical]}>{item.fever}°F</Text>
                </View>
                <View style={styles.vitalItem}>
                    <Text style={styles.vitalLabel}>Pulse</Text>
                    <Text style={[styles.vitalValue, (item.pulse < 50 || item.pulse > 120) && styles.critical]}>{item.pulse}</Text>
                </View>
                <View style={styles.vitalItem}>
                    <Text style={styles.vitalLabel}>BP</Text>
                    <Text style={styles.vitalValue}>{item.bp || '--/--'}</Text>
                </View>
            </View>

            <View style={styles.cardFooter}>
                <Text style={styles.timeText}>{new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Mediator ID: {item.mediator_id?.slice(0, 8)}</Text>
                <Text style={styles.reviewLink}>Add Prescription →</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Theme.colors.primary[0]} />
            <SafeLinearGradient colors={Theme.colors.primary} style={styles.header}>
                <View style={styles.headerTop}>
                    <View>
                        <Text style={styles.headerTitle}>Clinical Hub</Text>
                        <Text style={styles.headerSub}>Pending Medical Reviews</Text>
                    </View>
                    <TouchableOpacity style={styles.profileBtn} onPress={() => navigation.navigate('Settings')}>
                        <Text style={styles.profileIconLabel}>👤</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                        <Text style={styles.statVal}>{stats.total}</Text>
                        <Text style={styles.statLab}>Total</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={[styles.statVal, { color: '#FFD700' }]}>{stats.emergency}</Text>
                        <Text style={styles.statLab}>Emergency</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statVal}>{stats.pending}</Text>
                        <Text style={styles.statLab}>Pending</Text>
                    </View>
                </View>
            </SafeLinearGradient>

            <View style={styles.filterBar}>
                {(['All', 'Emergency', 'Pending'] as const).map(f => (
                    <TouchableOpacity
                        key={f}
                        style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
                        onPress={() => setFilter(f)}
                    >
                        <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <View style={styles.content}>
                <FlatList
                    data={alerts}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderAlert}
                    onRefresh={fetchAlerts}
                    refreshing={refreshing}
                    contentContainerStyle={styles.list}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyIcon}>✅</Text>
                            <Text style={styles.emptyTitle}>All Clear</Text>
                            <Text style={styles.emptyText}>There are no pending alerts in your region.</Text>
                            <TouchableOpacity style={styles.refreshBtn} onPress={fetchAlerts}>
                                <Text style={styles.refreshBtnText}>Refresh Status</Text>
                            </TouchableOpacity>
                        </View>
                    }
                />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FE' },
    header: { padding: 25, paddingBottom: 40, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
    headerTitle: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
    headerSub: { color: 'rgba(255,255,255,0.7)', marginTop: 5 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    profileBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
    profileIconLabel: { fontSize: 20 },
    statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 25 },
    statBox: { alignItems: 'center', flex: 1 },
    statVal: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
    statLab: { color: 'rgba(255,255,255,0.7)', fontSize: 11, marginTop: 2 },
    filterBar: { flexDirection: 'row', padding: 15, backgroundColor: '#fff', elevation: 2 },
    filterBtn: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, marginRight: 10, backgroundColor: '#F0F0FF' },
    filterBtnActive: { backgroundColor: '#5B3CD4' },
    filterText: { color: '#5B3CD4', fontSize: 13, fontWeight: '600' },
    filterTextActive: { color: '#fff' },
    content: { flex: 1 },
    list: { padding: 20, paddingBottom: 40 },
    card: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 20,
        marginBottom: 20,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 },
    patientName: { fontSize: 18, fontWeight: 'bold', color: '#1A1A2E' },
    patientInfo: { fontSize: 13, color: '#666', marginTop: 2 },
    badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
    vitalsRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#F8F9FE', padding: 15, borderRadius: 15 },
    vitalItem: { alignItems: 'center' },
    vitalLabel: { fontSize: 11, color: '#888', marginBottom: 4 },
    vitalValue: { fontSize: 16, fontWeight: 'bold', color: '#1A1A2E' },
    critical: { color: '#dc3545' },
    cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 15, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
    timeText: { fontSize: 11, color: '#AAA' },
    reviewLink: { color: '#5B3CD4', fontWeight: 'bold', fontSize: 13 },
    emptyContainer: { alignItems: 'center', marginTop: 100 },
    emptyIcon: { fontSize: 50, marginBottom: 20 },
    emptyTitle: { fontSize: 22, fontWeight: 'bold', color: '#1A1A2E' },
    emptyText: { color: '#666', textAlign: 'center', marginTop: 10, paddingHorizontal: 40, lineHeight: 20 },
    refreshBtn: { marginTop: 30, paddingHorizontal: 30, paddingVertical: 12, borderRadius: 25, backgroundColor: '#5B3CD4' },
    refreshBtnText: { color: '#fff', fontWeight: 'bold' }
});

export default DoctorDashboard;
