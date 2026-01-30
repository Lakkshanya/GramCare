import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, ScrollView, SafeAreaView, RefreshControl } from 'react-native';
import db from '../services/database';
import SafeLinearGradient from '../components/SafeLinearGradient';
import { Theme } from '../styles/Theme';

const MediatorDashboard = ({ navigation }: any) => {
    const [stats, setStats] = useState({ visits: 0, patients: 0, todayVisits: 0, pendingSync: 0 });
    const [refreshing, setRefreshing] = useState(false);

    const fetchStats = () => {
        const today = new Date().toISOString().split('T')[0];
        setRefreshing(true);
        db.transaction((tx: any) => {
            tx.executeSql('SELECT COUNT(*) as cnt FROM visits', [], (_: any, { rows }: any) => setStats(s => ({ ...s, visits: rows.item(0).cnt })));
            tx.executeSql('SELECT COUNT(*) as cnt FROM patients', [], (_: any, { rows }: any) => setStats(s => ({ ...s, patients: rows.item(0).cnt })));
            tx.executeSql('SELECT COUNT(*) as cnt FROM visits WHERE createdAt LIKE ?', [`${today}%`], (_: any, { rows }: any) => setStats(s => ({ ...s, todayVisits: rows.item(0).cnt })));

            // Pending Sync count
            tx.executeSql('SELECT (SELECT COUNT(*) FROM patients WHERE synced = 0) + (SELECT COUNT(*) FROM visits WHERE is_synced = 0) as total', [], (_: any, { rows }: any) => {
                setStats(s => ({ ...s, pendingSync: rows.item(0).total }));
                setRefreshing(false);
            }, () => setRefreshing(false));
        }, () => setRefreshing(false));
    };

    useEffect(() => {
        fetchStats();
    }, []);

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Theme.colors.primary[0]} />
            <SafeLinearGradient colors={Theme.colors.primary} style={styles.header}>
                <View style={styles.headerContent}>
                    <View>
                        <Text style={styles.greeting}>Village Health Hub</Text>
                        <Text style={styles.subtext}>Health Mediator Dashboard</Text>
                    </View>
                    <View style={styles.headerRight}>
                        <TouchableOpacity style={[styles.syncBadge, { backgroundColor: stats.pendingSync > 0 ? '#FF9800' : '#28A745' }]} onPress={() => navigation.navigate('SyncScreen')}>
                            <Text style={styles.syncBadgeText}>{stats.pendingSync > 0 ? `${stats.pendingSync} Pending` : 'Synced'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.profileBtn} onPress={() => navigation.navigate('Settings')}>
                            <Text style={styles.profileIcon}>👤</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.statsRow}>
                    <View style={styles.statsCard}>
                        <Text style={styles.statsVal}>{stats.patients}</Text>
                        <Text style={styles.statsLabel}>Total Patients</Text>
                    </View>
                    <View style={styles.statsCard}>
                        <Text style={styles.statsVal}>{stats.todayVisits}</Text>
                        <Text style={styles.statsLabel}>Visits Today</Text>
                    </View>
                </View>
            </SafeLinearGradient>

            <ScrollView
                contentContainerStyle={styles.scroll}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={fetchStats} colors={[Theme.colors.primary[0]]} />
                }
            >
                <TouchableOpacity
                    style={styles.emergencyBtnWrapper}
                    onPress={() => navigation.navigate('PatientList')}
                >
                    <SafeLinearGradient colors={['#dc3545', '#a71d2a']} style={styles.emergencyBtn}>
                        <Text style={styles.emergencyText}>🚨 TRIGGER EMERGENCY ALERT</Text>
                        <Text style={styles.emergencySub}>Quickly notify doctors in the region</Text>
                    </SafeLinearGradient>
                </TouchableOpacity>

                <View style={styles.menuTitleRow}>
                    <Text style={styles.menuTitle}>Core Actions</Text>
                </View>

                <View style={styles.menu}>
                    <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('PatientRegistration')}>
                        <View style={[styles.menuIconBox, { backgroundColor: 'rgba(91, 60, 212, 0.1)' }]}>
                            <Text style={styles.menuIcon}>➕</Text>
                        </View>
                        <Text style={styles.menuLabel}>New Patient</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('PatientList')}>
                        <View style={[styles.menuIconBox, { backgroundColor: 'rgba(40, 167, 69, 0.1)' }]}>
                            <Text style={styles.menuIcon}>📋</Text>
                        </View>
                        <Text style={styles.menuLabel}>Patient List</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('SyncScreen')}>
                        <View style={[styles.menuIconBox, { backgroundColor: 'rgba(2, 34, 94, 0.1)' }]}>
                            <Text style={styles.menuIcon}>🔄</Text>
                        </View>
                        <Text style={styles.menuLabel}>Sync Data</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Settings')}>
                        <View style={[styles.menuIconBox, { backgroundColor: 'rgba(136, 136, 136, 0.1)' }]}>
                            <Text style={styles.menuIcon}>⚙️</Text>
                        </View>
                        <Text style={styles.menuLabel}>Settings</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: { padding: 30, paddingBottom: 50, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
    headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
    headerRight: { flexDirection: 'row', alignItems: 'center' },
    syncBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginRight: 15 },
    syncBadgeText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
    greeting: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
    subtext: { color: 'rgba(255,255,255,0.7)', marginTop: 2 },
    profileBtn: { width: 45, height: 45, borderRadius: 23, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
    profileIcon: { fontSize: 20 },
    statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
    statsCard: { backgroundColor: 'rgba(255,255,255,0.15)', width: '47%', padding: 15, borderRadius: 15, alignItems: 'center' },
    statsVal: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
    statsLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2 },
    scroll: { flexGrow: 1, padding: 20 },
    emergencyBtnWrapper: { marginTop: -40, borderRadius: 20, overflow: 'hidden', elevation: 8, marginBottom: 25 },
    emergencyBtn: { padding: 25, alignItems: 'center' },
    emergencyText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    emergencySub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 5 },
    menuTitleRow: { marginBottom: 15, marginLeft: 5 },
    menuTitle: { fontSize: 18, fontWeight: 'bold', color: Theme.colors.black },
    menu: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    menuItem: {
        width: '47%',
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 20,
        marginBottom: 20,
        alignItems: 'center',
        elevation: 3,
        borderWidth: 1,
        borderColor: '#f0f0f0'
    },
    menuIconBox: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
    menuIcon: { fontSize: 28 },
    menuLabel: { fontWeight: '600', color: '#333' }
});

export default MediatorDashboard;
