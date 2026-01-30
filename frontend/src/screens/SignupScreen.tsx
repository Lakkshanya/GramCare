import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StatusBar, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { sendOtp, verifyOtp } from '../redux/slices/authSlice';
import { RootState, AppDispatch } from '../redux/store';
import SafeLinearGradient from '../components/SafeLinearGradient';
import { Theme } from '../styles/Theme';

const SignupScreen = ({ navigation }: any) => {
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [otpSent, setOtpSent] = useState(false);

    const dispatch = useDispatch<AppDispatch>();
    const { loading } = useSelector((state: RootState) => state.auth);

    const handleSendOTP = async () => {
        if (phone.length < 10) {
            Alert.alert("Invalid Phone", "Please enter a 10-digit mobile number.");
            return;
        }
        const result = await dispatch(sendOtp(phone));
        if (sendOtp.fulfilled.match(result)) {
            setOtpSent(true);
            // Inform user about demo OTP
            Alert.alert("OTP Sent", "For demo purpose, please use OTP: 123456");
        }
    };

    const handleVerify = async () => {
        if (otp.length < 6) {
            Alert.alert("Invalid OTP", "Please enter the 6-digit code.");
            return;
        }
        const result = await dispatch(verifyOtp({ phone, otp }));
        if (verifyOtp.fulfilled.match(result)) {
            navigation.navigate('RoleSelection');
        }
    };

    return (
        <SafeLinearGradient colors={Theme.colors.primary} style={styles.container}>
            <StatusBar barStyle="light-content" />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
                    <View style={styles.header}>
                        <Text style={styles.title}>Welcome to GramCare</Text>
                        <Text style={styles.subtitle}>Sign up to start serving your community</Text>
                    </View>

                    <View style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Mobile Number</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter 10 digit number"
                                placeholderTextColor="rgba(255,255,255,0.4)"
                                keyboardType="phone-pad"
                                value={phone}
                                onChangeText={setPhone}
                                editable={!otpSent}
                                selectionColor="#fff"
                            />
                        </View>

                        {otpSent && (
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>OTP Code (Use 123456)</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter 6 digit code"
                                    placeholderTextColor="rgba(255,255,255,0.4)"
                                    keyboardType="numeric"
                                    value={otp}
                                    onChangeText={setOtp}
                                    selectionColor="#fff"
                                    autoFocus
                                />
                            </View>
                        )}

                        <TouchableOpacity
                            style={styles.primaryBtnWrapper}
                            onPress={otpSent ? handleVerify : handleSendOTP}
                            disabled={loading}
                        >
                            <SafeLinearGradient colors={Theme.colors.button} style={styles.primaryBtn}>
                                {loading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.btnText}>{otpSent ? 'Verify OTP' : 'Send OTP'}</Text>
                                )}
                            </SafeLinearGradient>
                        </TouchableOpacity>

                        {otpSent && (
                            <TouchableOpacity onPress={() => setOtpSent(false)} style={styles.secondaryBtn}>
                                <Text style={styles.secondaryBtnText}>Change Phone Number</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    <View style={styles.footer}>
                        <Text style={styles.demoNote}>DEMO MODE: Uses Mock OTP '123456'</Text>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeLinearGradient>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    scroll: { flexGrow: 1, padding: 30, justifyContent: 'center' },
    header: { marginBottom: 50 },
    title: { fontSize: 32, fontWeight: 'bold', color: Theme.colors.white },
    subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.7)', marginTop: 10 },
    form: { backgroundColor: 'rgba(255,255,255,0.1)', padding: 25, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    inputGroup: { marginBottom: 20 },
    label: { color: 'rgba(255,255,255,0.6)', fontSize: 13, marginBottom: 8, marginLeft: 5 },
    input: {
        backgroundColor: Theme.colors.inputBackground,
        borderRadius: 12,
        padding: 15,
        color: '#FFFFFF', // Force white text for visibility
        fontSize: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)'
    },
    primaryBtnWrapper: { marginTop: 10, borderRadius: 12, overflow: 'hidden', elevation: 5 },
    primaryBtn: { padding: 18, alignItems: 'center' },
    btnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    secondaryBtn: { marginTop: 20, alignItems: 'center' },
    secondaryBtnText: { color: 'rgba(255,255,255,0.6)', fontSize: 14 },
    footer: { marginTop: 40, alignItems: 'center' },
    demoNote: { color: 'rgba(255,255,255,0.4)', fontSize: 12, fontWeight: '500', letterSpacing: 0.5 }
});

export default SignupScreen;
