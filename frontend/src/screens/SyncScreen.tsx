import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, StatusBar, SafeAreaView, ScrollView } from 'react-native';
import { syncData } from '../services/syncService';
import db from '../services/database';
import SafeLinearGradient from '../components/SafeLinearGradient';
import { Theme } from '../styles/Theme';

const SyncScreen = ({ navigation }: any) => {
    const [syncing, setSyncing] = useState(false);
    const [counts, setCounts] = useState({ patients: 0, visits: 0 });

    const fetchPending = () => {
        db.transaction((tx: any) => {
            tx.executeSql('SELECT COUNT(*) as cnt FROM patients WHERE synced = 0', [], (_: any, { rows }: any) => setCounts(c => ({ ...c, patients: rows.item(0).cnt })));
            tx.executeSql('SELECT COUNT(*) as cnt FROM visits WHERE is_synced = 0', [], (_: any, { rows }: any) => setCounts(c => ({ ...c, visits: rows.item(0).cnt })));
        });
    };

    useEffect(() => {
        fetchPending();
    }, []);

    const handleSync = async () => {
        try {
            setSyncing(true);
            await syncData();
            fetchPending();
        } catch (err) {
            console.error(err);
        } finally {
            setSyncing(false);
        }
    };

    const totalPending = counts.patients + counts.visits;

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Theme.colors.primary[0]} />
            <SafeLinearGradient colors={Theme.colors.primary} style={styles.header}>
                <View style={styles.headerTop}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Text style={styles.backIcon}>←</Text>
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.headerTitle}>Data Synchronization</Text>
                        <Text style={styles.headerSub}>Keep your records in sync with cloud</Text>
                    </View>
                </View>
            </SafeLinearGradient>

            <ScrollView contentContainerStyle={styles.scroll}>
                <View style={styles.syncCard}>
                    <View style={styles.statusRow}>
                        <View style={[styles.statusIndicator, { backgroundColor: totalPending > 0 ? '#FF9800' : '#28A745' }]} />
                        <Text style={styles.statusText}>{totalPending > 0 ? 'Pending Sync' : 'Up to Date'}</Text>
                    </View>

                    <Text style={styles.pendingCount}>{totalPending}</Text>
                    <Text style={styles.pendingLabel}>Total records waiting for upload</Text>

                    <View style={styles.detailsRow}>
                        <View style={styles.detailBox}>
                            <Text style={styles.detailVal}>{counts.patients}</Text>
                            <Text style={styles.detailLab}>Patients</Text>
                        </View>
                        <View style={styles.detailDivider} />
                        <View style={styles.detailBox}>
                            <Text style={styles.detailVal}>{counts.visits}</Text>
                            <Text style={styles.detailLab}>Visits</Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        style={styles.syncBtnWrapper}
                        onPress={handleSync}
                        disabled={syncing || totalPending === 0}
                    >
                        <SafeLinearGradient
                            colors={totalPending === 0 ? ['#E0E0E0', '#BDBDBD'] : Theme.colors.button}
                            style={styles.syncBtn}
                        >
                            {syncing ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.syncBtnText}>
                                    {totalPending === 0 ? 'Fully Synced' : 'Sync Now'}
                                </Text>
                            )}
                        </SafeLinearGradient>
                    </TouchableOpacity>
                </View>

                <View style={styles.infoBox}>
                    <Text style={styles.infoTitle}>💡 Why Sync?</Text>
                    <Text style={styles.infoText}>
                        Syncing ensures that patient records and visit data are securely backed up and visible to healthcare specialists in the region.
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FE' },
    header: { padding: 25, paddingBottom: 60, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
    headerTop: { flexDirection: 'row', alignItems: 'center' },
    backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    backIcon: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
    headerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
    headerSub: { color: 'rgba(255,255,255,0.7)', marginTop: 2, fontSize: 13 },
    scroll: { padding: 20 },
    syncCard: { backgroundColor: '#fff', borderRadius: 25, padding: 30, alignItems: 'center', elevation: 4, marginTop: -40, marginBottom: 25 },
    statusRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8F9FE', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, marginBottom: 20 },
    statusIndicator: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
    statusText: { fontSize: 12, fontWeight: 'bold', color: '#1A1A2E' },
    pendingCount: { fontSize: 60, fontWeight: 'bold', color: '#1A1A2E' },
    pendingLabel: { fontSize: 14, color: '#888', marginBottom: 30 },
    detailsRow: { flexDirection: 'row', width: '100%', justifyContent: 'space-around', marginBottom: 40, paddingHorizontal: 20 },
    detailBox: { alignItems: 'center', flex: 1 },
    detailVal: { fontSize: 20, fontWeight: 'bold', color: '#1A1A2E' },
    detailLab: { fontSize: 13, color: '#888', marginTop: 4 },
    detailDivider: { width: 1, backgroundColor: '#F0F0F0', height: '100%' },
    syncBtnWrapper: { width: '100%', borderRadius: 15, overflow: 'hidden', elevation: 5 },
    syncBtn: { padding: 18, alignItems: 'center' },
    syncBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    infoBox: { padding: 20, backgroundColor: 'rgba(91, 60, 212, 0.05)', borderRadius: 20, borderWidth: 1, borderColor: 'rgba(91, 60, 212, 0.1)' },
    infoTitle: { fontSize: 16, fontWeight: 'bold', color: '#5B3CD4', marginBottom: 8 },
    infoText: { fontSize: 14, color: '#5B3CD4', lineHeight: 20, opacity: 0.8 }
});

export default SyncScreen;
