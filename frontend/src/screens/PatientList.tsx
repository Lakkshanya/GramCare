import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TextInput, StyleSheet, TouchableOpacity, SafeAreaView, StatusBar, RefreshControl } from 'react-native';
import db from '../services/database';
import SafeLinearGradient from '../components/SafeLinearGradient';
import { Theme } from '../styles/Theme';

const PatientList = ({ navigation }: any) => {
    const [patients, setPatients] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    const fetchPatients = () => {
        setRefreshing(true);
        db.transaction((tx: any) => {
            // Join with latest visit to get last treatment date
            const query = `
                SELECT p.*, MAX(v.createdAt) as lastVisit 
                FROM patients p 
                LEFT JOIN visits v ON p.id = v.patient_id 
                GROUP BY p.id 
                ORDER BY p.name ASC
            `;
            tx.executeSql(query, [], (_: any, { rows }: any) => {
                const results = [];
                for (let i = 0; i < rows.length; i++) results.push(rows.item(i));
                setPatients(results);
                setRefreshing(false);
            }, () => setRefreshing(false));
        }, () => setRefreshing(false));
    };

    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            fetchPatients();
        });
        return unsubscribe;
    }, [navigation]);

    const filtered = patients.filter(p =>
        (p.name?.toLowerCase() || '').includes(search.toLowerCase()) ||
        (p.village?.toLowerCase() || '').includes(search.toLowerCase()) ||
        (p.id?.toLowerCase() || '').includes(search.toLowerCase())
    );

    const renderPatient = ({ item }: any) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('HealthDataEntry', { patient: item })}
        >
            <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                    <View style={styles.nameRow}>
                        <Text style={styles.name}>{item.name}</Text>
                        <View style={styles.idBadge}>
                            <Text style={styles.idBadgeText}>{item.id}</Text>
                        </View>
                    </View>
                    <Text style={styles.sub}>📍 {item.village}</Text>
                </View>
                <View style={styles.actionIcon}>
                    <Text style={styles.actionIconText}>→</Text>
                </View>
            </View>
            <View style={styles.cardFooter}>
                <View>
                    <Text style={styles.contact}>📞 {item.phone || item.emergencyContact || 'No Contact'}</Text>
                    {item.lastVisit && (
                        <Text style={styles.lastVisit}>Last Visit: {new Date(item.lastVisit).toLocaleDateString()}</Text>
                    )}
                </View>
                {item.synced === 0 && (
                    <View style={styles.offlineBadge}>
                        <Text style={styles.offlineText}>Offline</Text>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Theme.colors.primary[0]} />
            <SafeLinearGradient colors={Theme.colors.primary} style={styles.header}>
                <View style={styles.headerTop}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Text style={styles.backIcon}>←</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Patient Registry</Text>
                </View>

                <View style={styles.searchContainer}>
                    <Text style={styles.searchIcon}>🔍</Text>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search by name or village..."
                        placeholderTextColor="rgba(255,255,255,0.5)"
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>
            </SafeLinearGradient>

            <View style={styles.content}>
                <FlatList
                    data={filtered}
                    keyExtractor={p => p.id.toString()}
                    renderItem={renderPatient}
                    onRefresh={fetchPatients}
                    refreshing={refreshing}
                    contentContainerStyle={styles.list}
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <Text style={styles.emptyIcon}>👥</Text>
                            <Text style={styles.emptyText}>No patients found matching "{search}"</Text>
                        </View>
                    }
                />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FE' },
    header: { padding: 25, paddingBottom: 35, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
    headerTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    backIcon: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
    headerTitle: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: 15,
        paddingHorizontal: 15,
        height: 50
    },
    searchIcon: { fontSize: 16, marginRight: 10 },
    searchInput: { flex: 1, color: '#fff', fontSize: 15 },
    nameRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
    idBadge: { backgroundColor: 'rgba(91, 60, 212, 0.1)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, marginLeft: 10 },
    idBadgeText: { color: '#5B3CD4', fontSize: 10, fontWeight: 'bold' },
    content: { flex: 1 },
    list: { padding: 20 },
    card: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 20,
        marginBottom: 15,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 5
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    name: { fontSize: 18, fontWeight: 'bold', color: '#1A1A2E' },
    sub: { color: '#666', marginTop: 4, fontSize: 14 },
    actionIcon: { width: 35, height: 35, borderRadius: 18, backgroundColor: '#F0F0FF', justifyContent: 'center', alignItems: 'center' },
    actionIconText: { color: '#5B3CD4', fontWeight: 'bold' },
    cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 15, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F8F9FE' },
    contact: { fontSize: 12, color: '#888' },
    lastVisit: { fontSize: 12, color: '#5B3CD4', marginTop: 4, fontWeight: '500' },
    offlineBadge: { backgroundColor: '#FFF4E5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    offlineText: { color: '#FF9800', fontSize: 10, fontWeight: 'bold' },
    empty: { alignItems: 'center', marginTop: 100 },
    emptyIcon: { fontSize: 50, color: '#DDD', marginBottom: 15 },
    emptyText: { color: '#999', textAlign: 'center' }
});

export default PatientList;
