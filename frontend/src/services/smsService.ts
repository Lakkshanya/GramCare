import { NativeModules, PermissionsAndroid, Platform } from 'react-native';

const DirectSms = NativeModules.DirectSms;

export const sendSMS = async (phoneNumber: string, message: string) => {
    if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.SEND_SMS
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
            DirectSms.sendDirectSms(phoneNumber, message);
            return true;
        }
    }
    return false;
};

export const triggerEmergencySMS = async (patient: any, vitals: any) => {
    const message = `EMERGENCY: ${patient.name} (${patient.age}y). Vitals: Fever ${vitals.fever}°F, BP ${vitals.systolic}/${vitals.diastolic}, Pulse ${vitals.pulse}. Location: ${patient.village}. Please check dashboard!`;
    // In a real scenario, this would loop through emergency contacts
    return sendSMS(patient.emergencyContact, message);
};
