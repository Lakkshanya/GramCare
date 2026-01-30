import React from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, StatusBar, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import db from '../services/database';
import SafeLinearGradient from '../components/SafeLinearGradient';
import { Theme } from '../styles/Theme';
import { store } from '../redux/store';

const PatientSchema = Yup.object().shape({
    name: Yup.string().required('Required'),
    age: Yup.number().required('Required').positive().integer(),
    gender: Yup.string().required('Required'),
    village: Yup.string().required('Required'),
    phone: Yup.string().min(10, 'Too Short!').required('Required'),
    aadhaar: Yup.string().length(12, 'Must be 12 digits').required('Required'),
});

const PatientRegistration = ({ navigation }: any) => {
    const generateId = () => {
        const year = new Date().getFullYear();
        const rand = Math.floor(100000 + Math.random() * 900000);
        return `GC-${year}${rand}`;
    };

    const patientId = generateId();

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Theme.colors.primary[0]} />
            <SafeLinearGradient colors={Theme.colors.primary} style={styles.header}>
                <View style={styles.headerTop}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Text style={styles.backIcon}>←</Text>
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.headerTitle}>Register Patient</Text>
                        <Text style={styles.headerSub}>Add a new member to the records</Text>
                    </View>
                </View>
            </SafeLinearGradient>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={styles.scroll}>
                    <Formik
                        initialValues={{ name: '', age: '', gender: '', village: '', phone: '', aadhaar: '' }}
                        validationSchema={PatientSchema}
                        onSubmit={(values) => {
                            const mediatorId = store.getState().auth.user?.id;
                            db.transaction((tx: any) => {
                                tx.executeSql(
                                    'INSERT INTO patients (id, name, age, gender, village, emergencyContact, aadhaar, mediator_id, synced, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                                    [patientId, values.name, parseInt(values.age), values.gender, values.village, values.phone, values.aadhaar, mediatorId, 0, new Date().toISOString()],
                                    () => {
                                        console.log('Patient registered successfully');
                                        navigation.goBack();
                                    },
                                    (err: any) => {
                                        console.error('Error registering patient:', err);
                                        // You could add an alert here to show the user
                                    }
                                );
                            });
                        }}
                    >
                        {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                            <View style={styles.form}>
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Generated Patient ID</Text>
                                    <View style={[styles.input, styles.idInput]}>
                                        <Text style={styles.idText}>{patientId}</Text>
                                    </View>
                                </View>

                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Full Name</Text>
                                    <TextInput
                                        style={styles.input}
                                        onChangeText={handleChange('name')}
                                        onBlur={handleBlur('name')}
                                        value={values.name}
                                        placeholder="e.g. Ram Kumar"
                                    />
                                    {touched.name && errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
                                </View>

                                <View style={styles.row}>
                                    <View style={[styles.inputGroup, { width: '45%' }]}>
                                        <Text style={styles.label}>Age</Text>
                                        <TextInput
                                            style={styles.input}
                                            onChangeText={handleChange('age')}
                                            keyboardType="numeric"
                                            value={values.age}
                                            placeholder=" years"
                                        />
                                        {touched.age && errors.age && <Text style={styles.errorText}>{errors.age}</Text>}
                                    </View>
                                    <View style={[styles.inputGroup, { width: '45%' }]}>
                                        <Text style={styles.label}>Gender</Text>
                                        <TextInput
                                            style={styles.input}
                                            onChangeText={handleChange('gender')}
                                            value={values.gender}
                                            placeholder="Male/Female"
                                        />
                                        {touched.gender && errors.gender && <Text style={styles.errorText}>{errors.gender}</Text>}
                                    </View>
                                </View>

                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Village / Address</Text>
                                    <TextInput
                                        style={styles.input}
                                        onChangeText={handleChange('village')}
                                        value={values.village}
                                        placeholder="Village Name"
                                    />
                                    {touched.village && errors.village && <Text style={styles.errorText}>{errors.village}</Text>}
                                </View>

                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Aadhaar Number</Text>
                                    <TextInput
                                        style={styles.input}
                                        onChangeText={handleChange('aadhaar')}
                                        keyboardType="numeric"
                                        maxLength={12}
                                        value={values.aadhaar}
                                        placeholder="12-digit number"
                                    />
                                    {touched.aadhaar && errors.aadhaar && <Text style={styles.errorText}>{errors.aadhaar}</Text>}
                                </View>

                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Emergency Contact</Text>
                                    <TextInput
                                        style={styles.input}
                                        onChangeText={handleChange('phone')}
                                        keyboardType="phone-pad"
                                        value={values.phone}
                                        placeholder="Phone Number"
                                    />
                                    {touched.phone && errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
                                </View>

                                <TouchableOpacity style={styles.submitBtnWrapper} onPress={() => handleSubmit()}>
                                    <SafeLinearGradient colors={Theme.colors.button} style={styles.submitBtn}>
                                        <Text style={styles.submitBtnText}>Confirm Registration</Text>
                                    </SafeLinearGradient>
                                </TouchableOpacity>
                            </View>
                        )}
                    </Formik>
                </ScrollView>
            </KeyboardAvoidingView>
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
    scroll: { padding: 20 },
    form: { backgroundColor: '#fff', borderRadius: 25, padding: 20, elevation: 3, marginTop: -20 },
    inputGroup: { marginBottom: 18 },
    label: { fontSize: 13, color: '#888', marginBottom: 8, fontWeight: '500' },
    input: { backgroundColor: '#F8F9FE', borderRadius: 12, padding: 15, fontSize: 16, color: '#1A1A2E', borderWidth: 1, borderColor: '#F0F0F0' },
    idInput: { backgroundColor: 'rgba(91, 60, 212, 0.05)', borderColor: 'rgba(91, 60, 212, 0.2)', borderStyle: 'dashed' },
    idText: { fontSize: 18, fontWeight: 'bold', color: '#5B3CD4', letterSpacing: 1 },
    row: { flexDirection: 'row', justifyContent: 'space-between' },
    submitBtnWrapper: { marginTop: 10, borderRadius: 15, overflow: 'hidden', elevation: 5 },
    submitBtn: { padding: 18, alignItems: 'center' },
    submitBtnText: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
    errorText: { color: '#DC3545', fontSize: 11, marginTop: 4, marginLeft: 5 }
});

export default PatientRegistration;
