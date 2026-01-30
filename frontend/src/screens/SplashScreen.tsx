import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, StatusBar } from 'react-native';
import { useDispatch } from 'react-redux';
import { initDB } from '../services/database';
import EncryptedStorage from 'react-native-encrypted-storage';
import { setAuthData } from '../redux/slices/authSlice';
import SafeLinearGradient from '../components/SafeLinearGradient';
import { Theme } from '../styles/Theme';

const SplashScreen = ({ navigation }: any) => {
    const dispatch = useDispatch();

    useEffect(() => {
        const bootstrap = async () => {
            await initDB();
            try {
                // Simulate deep loading for brand experience
                const startTime = Date.now();
                const session = await EncryptedStorage.getItem('user_session');
                const endTime = Date.now();
                const waitTime = Math.max(0, 2000 - (endTime - startTime));

                setTimeout(() => {
                    if (session) {
                        const data = JSON.parse(session);
                        dispatch(setAuthData(data));

                        const role = data.user?.role;
                        if (role === 'Mediator') navigation.replace('MediatorDashboard');
                        else if (role === 'Doctor') navigation.replace('DoctorDashboard');
                        else if (role === 'Admin') navigation.replace('AdminDashboard');
                        else navigation.replace('RoleSelection');
                    } else {
                        navigation.replace('Signup');
                    }
                }, waitTime);
            } catch (e) {
                console.error("Session restore failed", e);
                navigation.replace('Signup');
            }
        };
        bootstrap();
    }, []);

    return (
        <SafeLinearGradient colors={Theme.colors.primary} style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Theme.colors.primary[0]} />
            <View style={styles.content}>
                <Text style={styles.logo}>GramCare</Text>
                <Text style={styles.tagline}>Bridging the Rural Healthcare Gap</Text>
                <ActivityIndicator size="large" color="#fff" style={styles.loader} />
            </View>
            <Text style={styles.version}>v1.0.0</Text>
        </SafeLinearGradient>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    content: { alignItems: 'center' },
    logo: { fontSize: 42, fontWeight: 'bold', color: '#fff', letterSpacing: 2 },
    tagline: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 5, fontWeight: '500' },
    loader: { marginTop: 40 },
    version: { position: 'absolute', bottom: 30, color: 'rgba(255,255,255,0.3)', fontSize: 12 }
});

export default SplashScreen;
