import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
    en: {
        translation: {
            "welcome": "Welcome",
            "emergency": "Emergency",
            "sync": "Sync Data",
            "add_patient": "Add Patient",
            "patients": "Patients",
            "vitals": "Vitals",
            "save": "Save",
            "language": "Language"
        }
    },
    hi: {
        translation: {
            "welcome": "स्वागत है",
            "emergency": "आपातकालीन",
            "sync": "डेटा सिंक",
            "add_patient": "मरीज जोड़ें",
            "patients": "मरीज",
            "vitals": "वाइटल्स",
            "save": "सहेजें",
            "language": "भाषा"
        }
    }
};

i18n
    .use(initReactI18next)
    .init({
        resources,
        lng: "en",
        interpolation: {
            escapeValue: false
        },
        compatibilityJSON: 'v3'
    });

export default i18n;
