import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, StatusBar, SafeAreaView, ActivityIndicator, RefreshControl } from 'react-native';
import api from '../services/api';
import SafeLinearGradient from '../components/SafeLinearGradient';
import { Theme } from '../styles/Theme';

const PendingApprovals = ({ navigation }: any) => {
    const [pending, setPending] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const fetchPending = async (isRefresh = false) => {
        try {
            if (isRefresh) setRefreshing(true);
            else setLoading(true);
            const res = await api.get('/admin/users');
            // Filter only inactive users who need approval
            const inactive = res.data.filter((u: any) => u.status === 'inactive');
            setPending(inactive);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchPending();
    }, []);

    const handleApproval = async (id: string, status: 'approved' | 'rejected') => {
        try {
            // Backend expects userId in params and status in body
            await api.put(`/admin/users/${id}`, { status: status === 'approved' ? 'active' : 'inactive' });
            fetchPending();
        } catch (err) {
            console.error(err);
        }
    };

    const renderUser = ({ item }: any) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View>
                    <Text style={styles.phone}>{item.phone}</Text>
                    <View style={styles.roleBadge}>
                        <Text style={styles.roleText}>{item.role.toUpperCase()}</Text>
                    </View>
                </View>
                <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
            </View>

            <View style={styles.actions}>
                <TouchableOpacity
                    style={[styles.btn, styles.rejectBtn]}
                    onPress={() => handleApproval(item.id, 'rejected')}
                >
                    <Text style={styles.rejectText}>Reject</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.btn, styles.approveBtn]}
                    onPress={() => handleApproval(item.id, 'approved')}
                >
                    <SafeLinearGradient colors={['#28A745', '#218838']} style={styles.approveGradient}>
                        <Text style={styles.approveText}>Approve Access</Text>
                    </SafeLinearGradient>
                </TouchableOpacity>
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
                        <Text style={styles.headerTitle}>User Approvals</Text>
                        <Text style={styles.headerSub}>Verify and grant access to health workers</Text>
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
                        data={pending}
                        keyExtractor={item => item.id}
                        renderItem={renderUser}
                        onRefresh={() => fetchPending(true)}
                        refreshing={refreshing}
                        contentContainerStyle={styles.list}
                        ListEmptyComponent={
                            <View style={styles.empty}>
                                <Text style={styles.emptyIcon}>✨</Text>
                                <Text style={styles.emptyText}>All requests have been processed!</Text>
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
    card: { backgroundColor: '#fff', borderRadius: 20, padding: 20, elevation: 3, marginBottom: 15 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
    phone: { fontSize: 18, fontWeight: 'bold', color: '#1A1A2E' },
    roleBadge: { backgroundColor: '#F0F0FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginTop: 6, alignSelf: 'flex-start' },
    roleText: { color: '#5B3CD4', fontSize: 10, fontWeight: 'bold' },
    date: { fontSize: 12, color: '#888' },
    actions: { flexDirection: 'row', justifyContent: 'space-between' },
    btn: { borderRadius: 12, overflow: 'hidden', height: 45, justifyContent: 'center', alignItems: 'center' },
    rejectBtn: { width: '30%', backgroundColor: '#F8F9FE', borderWidth: 1, borderColor: '#EEE' },
    approveBtn: { width: '65%' },
    approveGradient: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
    rejectText: { color: '#666', fontWeight: 'bold' },
    approveText: { color: '#fff', fontWeight: 'bold' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    empty: { alignItems: 'center', marginTop: 100 },
    emptyIcon: { fontSize: 50, marginBottom: 15 },
    emptyText: { color: '#999', fontSize: 16 }
});

export default PendingApprovals;
