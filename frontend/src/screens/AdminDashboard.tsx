import React from 'react';
import { View, Text, StyleSheet, ScrollView, StatusBar, SafeAreaView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import SafeLinearGradient from '../components/SafeLinearGradient';
import { Theme } from '../styles/Theme';
import api from '../services/api';

const AdminDashboard = ({ navigation }: any) => {
    const [data, setData] = React.useState<any>(null);
    const [logs, setLogs] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [refreshing, setRefreshing] = React.useState(false);

    const fetchData = async (isRefresh = false) => {
        try {
            if (isRefresh) setRefreshing(true);
            else setLoading(true);
            const [analytics, emergency, sync] = await Promise.all([
                api.get('/admin/analytics'),
                api.get('/admin/emergency/logs'),
                api.get('/admin/sync/logs')
            ]);
            setData(analytics.data);
            setLogs(emergency.data.slice(0, 5));
            // Maybe store sync logs too if space allows
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    React.useEffect(() => {
        fetchData();
    }, []);

    const statItems = [
        { label: 'Active Mediators', value: data?.totals?.mediators || '0', icon: '👩🏾‍🌾', color: '#5B3CD4' },
        { label: 'Registered Doctors', value: data?.totals?.doctors || '0', icon: '👨‍⚕️', color: '#28A745' },
        { label: 'Emergency Alerts', value: data?.totals?.emergencies || '0', icon: '🚨', color: '#DC3545' },
        { label: 'Total Patients', value: data?.totals?.patients || '0', icon: '👥', color: '#17A2B8' }
    ];

    if (loading && !data) {
        return (
            <SafeAreaView style={styles.container}>
                <ActivityIndicator size="large" color={Theme.colors.primary[0]} style={{ flex: 1 }} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Theme.colors.primary[0]} />
            <SafeLinearGradient colors={Theme.colors.primary} style={styles.header}>
                <Text style={styles.headerTitle}>Admin Panel</Text>
                <Text style={styles.headerSub}>GramCare System Overview</Text>
            </SafeLinearGradient>

            <ScrollView
                contentContainerStyle={styles.scroll}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={() => fetchData(true)} colors={[Theme.colors.primary[0]]} />
                }
            >
                <View style={styles.grid}>
                    {statItems.map((stat, i) => (
                        <View key={i} style={styles.statCard}>
                            <View style={[styles.iconBox, { backgroundColor: stat.color + '15' }]}>
                                <Text style={styles.icon}>{stat.icon}</Text>
                            </View>
                            <Text style={styles.statValue}>{stat.value}</Text>
                            <Text style={styles.statLabel}>{stat.label}</Text>
                        </View>
                    ))}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>System Management</Text>
                    <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('PendingApprovals')}>
                        <Text style={styles.menuText}>User Approval Requests</Text>
                        <View style={styles.badge}><Text style={styles.badgeText}>3</Text></View>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.menuItem} onPress={() => { }}>
                        <Text style={styles.menuText}>Regional Health Reports</Text>
                        <Text style={styles.arrow}>→</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.menuItem} onPress={() => { }}>
                        <Text style={styles.menuText}>System Access Logs</Text>
                        <Text style={styles.arrow}>→</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Recent Emergency Alerts</Text>
                    {logs.length > 0 ? logs.map((log, i) => (
                        <View key={i} style={styles.logCard}>
                            <View style={styles.logLeft}>
                                <Text style={styles.logName}>{log.Visit?.Patient?.name || 'N/A'}</Text>
                                <Text style={styles.logMeta}>{log.Visit?.Patient?.village} • {log.status}</Text>
                            </View>
                            <View style={[styles.logBadge, { backgroundColor: log.sms_sent ? '#E8F5E9' : '#FFEBEE' }]}>
                                <Text style={[styles.logBadgeText, { color: log.sms_sent ? '#2E7D32' : '#C62828' }]}>
                                    SMS: {log.sms_sent ? 'SENT' : 'FAILED'}
                                </Text>
                            </View>
                        </View>
                    )) : (
                        <Text style={styles.emptyLogs}>No recent emergency alerts</Text>
                    )}
                </View>

                <View style={styles.placeholderCard}>
                    <Text style={styles.placeholderTitle}>Top Villages by Patient Count</Text>
                    {data?.villageStats?.map((v: any, i: number) => (
                        <View key={i} style={styles.villageRow}>
                            <Text style={styles.villageName}>{v.village}</Text>
                            <View style={styles.villageBarWrapper}>
                                <View style={[styles.villageBar, { width: `${Math.min(100, (v.count / (data.totals.patients || 1)) * 100)}%` }]} />
                                <Text style={styles.villageCount}>{v.count}</Text>
                            </View>
                        </View>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FE' },
    header: { padding: 25, paddingBottom: 40, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
    headerTitle: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
    headerSub: { color: 'rgba(255,255,255,0.7)', marginTop: 5 },
    scroll: { flexGrow: 1, padding: 20 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: -20 },
    statCard: {
        backgroundColor: '#fff',
        width: '47%',
        padding: 20,
        borderRadius: 20,
        marginBottom: 20,
        elevation: 3,
        alignItems: 'center'
    },
    iconBox: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
    icon: { fontSize: 24 },
    statValue: { fontSize: 20, fontWeight: 'bold', color: '#1A1A2E' },
    statLabel: { fontSize: 12, color: '#888', marginTop: 4, textAlign: 'center' },
    section: { marginTop: 10, marginBottom: 25 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1A1A2E', marginBottom: 15 },
    menuItem: {
        backgroundColor: '#fff',
        padding: 18,
        borderRadius: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
        elevation: 1
    },
    menuText: { fontSize: 15, color: '#333', fontWeight: '500' },
    badge: { backgroundColor: '#DC3545', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    badgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
    arrow: { color: '#CCC', fontSize: 18 },
    logCard: { backgroundColor: '#fff', padding: 15, borderRadius: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, elevation: 1 },
    logLeft: { flex: 1 },
    logName: { fontSize: 14, fontWeight: 'bold', color: '#333' },
    logMeta: { fontSize: 11, color: '#888', marginTop: 2 },
    logBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    logBadgeText: { fontSize: 10, fontWeight: 'bold' },
    emptyLogs: { textAlign: 'center', color: '#888', marginTop: 10, fontStyle: 'italic' },
    villageRow: { marginBottom: 15 },
    villageName: { fontSize: 13, color: '#333', marginBottom: 5 },
    villageBarWrapper: { flexDirection: 'row', alignItems: 'center' },
    villageBar: { height: 8, backgroundColor: '#5B3CD4', borderRadius: 4 },
    villageCount: { fontSize: 12, color: '#5B3CD4', fontWeight: 'bold', marginLeft: 10 },
    placeholderCard: { backgroundColor: '#fff', padding: 20, borderRadius: 20, elevation: 2 },
    placeholderTitle: { fontSize: 16, fontWeight: 'bold', color: '#1A1A2E', marginBottom: 15 }
});

export default AdminDashboard;
