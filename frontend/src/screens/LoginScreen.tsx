import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, SafeAreaView, Image } from 'react-native';
import SafeLinearGradient from '../components/SafeLinearGradient';
import { Theme } from '../styles/Theme';

const LoginScreen = ({ navigation }: any) => {
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />
            <View style={styles.content}>
                <View style={styles.logoCircle}>
                    <Text style={styles.logoText}>GC</Text>
                </View>

                <Text style={styles.title}>GramCare</Text>
                <Text style={styles.subtitle}>Rural Healthcare for Everyone</Text>

                <View style={styles.card}>
                    <Text style={styles.cardText}>
                        Connect with specialized doctors and manage rural health records seamlessly.
                    </Text>

                    <TouchableOpacity style={styles.btnWrapper} onPress={() => navigation.navigate('Signup')}>
                        <SafeLinearGradient colors={Theme.colors.button} style={styles.btn}>
                            <Text style={styles.btnText}>GET STARTED</Text>
                        </SafeLinearGradient>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.infoLink}>
                    <Text style={styles.infoLinkText}>Privacy & Terms of Service</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
    logoCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#F0F0FF', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
    logoText: { fontSize: 40, fontWeight: 'bold', color: '#5B3CD4' },
    title: { fontSize: 36, fontWeight: 'bold', color: '#1A1A2E' },
    subtitle: { fontSize: 16, color: '#888', marginTop: 5, marginBottom: 50 },
    card: { width: '100%', padding: 30, borderRadius: 30, backgroundColor: '#F8F9FE', alignItems: 'center' },
    cardText: { fontSize: 15, color: '#666', textAlign: 'center', lineHeight: 22, marginBottom: 30 },
    btnWrapper: { width: '100%', borderRadius: 15, overflow: 'hidden', elevation: 3 },
    btn: { padding: 18, alignItems: 'center' },
    btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16, letterSpacing: 1 },
    infoLink: { marginTop: 30 },
    infoLinkText: { color: '#BBB', fontSize: 12, fontWeight: '500' }
});

export default LoginScreen;
