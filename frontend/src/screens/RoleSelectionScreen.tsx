import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, ScrollView } from 'react-native';
import { useDispatch } from 'react-redux';
import { updateRole } from '../redux/slices/authSlice';
import { AppDispatch } from '../redux/store';
import SafeLinearGradient from '../components/SafeLinearGradient';
import { Theme } from '../styles/Theme';

const RoleSelectionScreen = ({ navigation }: any) => {
    const dispatch = useDispatch<AppDispatch>();

    const selectRole = async (role: string) => {
        const result = await dispatch(updateRole(role));
        if (updateRole.fulfilled.match(result)) {
            if (role === 'Mediator') navigation.replace('MediatorDashboard');
            else if (role === 'Doctor') navigation.replace('DoctorDashboard');
            else if (role === 'Admin') navigation.replace('AdminDashboard');
        }
    };

    const roles = [
        { id: 'Mediator', title: 'Health Mediator', icon: '🩺', desc: 'Manage patients and record vitals in your village.' },
        { id: 'Doctor', title: 'Doctor / Specialist', icon: '👨‍⚕️', desc: 'Review emergency alerts and provide consultations.' },
        { id: 'Admin', title: 'Health Administrator', icon: '📊', desc: 'Manage regional health data and resources.' }
    ];

    return (
        <SafeLinearGradient colors={Theme.colors.primary} style={styles.container}>
            <StatusBar barStyle="light-content" />
            <ScrollView contentContainerStyle={styles.scroll}>
                <View style={styles.header}>
                    <Text style={styles.title}>Select Your Role</Text>
                    <Text style={styles.subtitle}>Choose your responsibility in GramCare</Text>
                </View>

                {roles.map((role) => (
                    <TouchableOpacity key={role.id} style={styles.card} onPress={() => selectRole(role.id)}>
                        <View style={styles.cardHeader}>
                            <Text style={styles.icon}>{role.icon}</Text>
                            <View>
                                <Text style={styles.cardTitle}>{role.title}</Text>
                                <Text style={styles.cardDesc}>{role.desc}</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </SafeLinearGradient>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    scroll: { flexGrow: 1, padding: 25, justifyContent: 'center' },
    header: { marginBottom: 40 },
    title: { fontSize: 32, fontWeight: 'bold', color: Theme.colors.white },
    subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.7)', marginTop: 10 },
    card: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 20,
        padding: 25,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        elevation: 3
    },
    cardHeader: { flexDirection: 'row', alignItems: 'center' },
    icon: { fontSize: 40, marginRight: 20 },
    cardTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
    cardDesc: { color: 'rgba(255,255,255,0.6)', marginTop: 5, fontSize: 14, lineHeight: 20, paddingRight: 40 }
});

export default RoleSelectionScreen;
