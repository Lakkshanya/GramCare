import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, SafeAreaView, ScrollView } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import EncryptedStorage from 'react-native-encrypted-storage';
import { logout } from '../redux/slices/authSlice';
import { useTranslation } from 'react-i18next';
import SafeLinearGradient from '../components/SafeLinearGradient';
import { Theme } from '../styles/Theme';
import { RootState } from '../redux/store';

const SettingsScreen = ({ navigation }: any) => {
    const dispatch = useDispatch();
    const { i18n } = useTranslation();
    const { user, role } = useSelector((state: RootState) => state.auth);

    const handleLogout = async () => {
        await EncryptedStorage.removeItem('user_session');
        dispatch(logout());
        navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
    };

    const SettingItem = ({ icon, title, value, onPress, danger }: any) => (
        <TouchableOpacity style={styles.item} onPress={onPress}>
            <View style={styles.itemLeft}>
                <View style={[styles.iconBox, danger && styles.dangerIconBox]}>
                    <Text style={styles.icon}>{icon}</Text>
                </View>
                <View>
                    <Text style={[styles.itemTitle, danger && styles.dangerText]}>{title}</Text>
                    {value && <Text style={styles.itemValue}>{value}</Text>}
                </View>
            </View>
            <Text style={styles.arrow}>→</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Theme.colors.primary[0]} />
            <SafeLinearGradient colors={Theme.colors.primary} style={styles.header}>
                <View style={[styles.headerTop, { marginBottom: 20 }]}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Text style={styles.backIcon}>←</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>User Settings</Text>
                </View>
                <View style={styles.profileRow}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{user?.phone?.slice(-2) || 'GC'}</Text>
                    </View>
                    <View>
                        <Text style={styles.userName}>{user?.phone || 'Health Worker'}</Text>
                        <Text style={styles.userRole}>{role} ID: {user?.id?.slice(0, 8) || '####'}</Text>
                    </View>
                </View>
            </SafeLinearGradient>

            <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={styles.sectionTitle}>Preferences</Text>
                <SettingItem
                    icon="🌐"
                    title="Application Language"
                    value={i18n.language === 'en' ? 'English (US)' : 'Hindi (हिंदी)'}
                    onPress={() => i18n.changeLanguage(i18n.language === 'en' ? 'hi' : 'en')}
                />

                <Text style={styles.sectionTitle}>Account & System</Text>
                <SettingItem icon="🛡️" title="Privacy & Security" onPress={() => { }} />
                <SettingItem icon="ℹ️" title="About GramCare" value="v1.0.4 Premium" onPress={() => { }} />

                <View style={styles.spacer} />

                <SettingItem
                    icon="🚪"
                    title="Logout Session"
                    onPress={handleLogout}
                    danger
                />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FE' },
    header: { padding: 30, paddingBottom: 50, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
    headerTop: { flexDirection: 'row', alignItems: 'center' },
    backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    backIcon: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
    headerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
    profileRow: { flexDirection: 'row', alignItems: 'center' },
    avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 20 },
    avatarText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
    userName: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    userRole: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2 },
    scroll: { padding: 25 },
    sectionTitle: { fontSize: 13, fontWeight: 'bold', color: '#888', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 15, marginTop: 10 },
    item: {
        backgroundColor: '#fff',
        padding: 18,
        borderRadius: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
        elevation: 2
    },
    itemLeft: { flexDirection: 'row', alignItems: 'center' },
    iconBox: { width: 45, height: 45, borderRadius: 12, backgroundColor: '#F0F0FF', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    dangerIconBox: { backgroundColor: 'rgba(220, 53, 69, 0.1)' },
    icon: { fontSize: 20 },
    itemTitle: { fontSize: 15, fontWeight: '600', color: '#1A1A2E' },
    itemValue: { fontSize: 13, color: '#888', marginTop: 2 },
    dangerText: { color: '#DC3545' },
    arrow: { color: '#CCC', fontSize: 18 },
    spacer: { height: 20 }
});

export default SettingsScreen;
