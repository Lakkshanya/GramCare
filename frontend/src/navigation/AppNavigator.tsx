import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from '../screens/SplashScreen';
import SignupScreen from '../screens/SignupScreen';
import LoginScreen from '../screens/LoginScreen';
import RoleSelectionScreen from '../screens/RoleSelectionScreen';
import MediatorDashboard from '../screens/MediatorDashboard';
import PatientRegistration from '../screens/PatientRegistration';
import PatientList from '../screens/PatientList';
import HealthDataEntry from '../screens/HealthDataEntry';
import EmergencyMode from '../screens/EmergencyMode';
import SyncScreen from '../screens/SyncScreen';
import DoctorDashboard from '../screens/DoctorDashboard';
import PrescriptionForm from '../screens/PrescriptionForm';
import AdminDashboard from '../screens/AdminDashboard';
import SettingsScreen from '../screens/SettingsScreen';
import PatientHistory from '../screens/PatientHistory';
import PendingApprovals from '../screens/PendingApprovals';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
    const { token, role } = useSelector((state: RootState) => state.auth);

    return (
        <Stack.Navigator initialRouteName="Splash">
            <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Signup" component={SignupScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen name="RoleSelection" component={RoleSelectionScreen} />

            {/* Mediator Screens */}
            <Stack.Screen name="MediatorDashboard" component={MediatorDashboard} options={{ title: 'Mediator Dashboard' }} />
            <Stack.Screen name="PatientRegistration" component={PatientRegistration} options={{ title: 'New Patient' }} />
            <Stack.Screen name="PatientList" component={PatientList} options={{ title: 'My Patients' }} />
            <Stack.Screen name="HealthDataEntry" component={HealthDataEntry} options={{ title: 'Record Vitals' }} />
            <Stack.Screen name="EmergencyMode" component={EmergencyMode} options={{ title: 'EMERGENCY ALERT', headerStyle: { backgroundColor: '#dc3545' }, headerTintColor: '#fff' }} />
            <Stack.Screen name="SyncScreen" component={SyncScreen} options={{ title: 'Sync Management' }} />

            {/* Doctor Screens */}
            <Stack.Screen name="DoctorDashboard" component={DoctorDashboard} options={{ title: 'Clinical Alerts' }} />
            <Stack.Screen name="PrescriptionForm" component={PrescriptionForm} options={{ title: 'Issue Prescription' }} />
            <Stack.Screen name="PatientHistory" component={PatientHistory} options={{ title: 'Medical History' }} />

            {/* Admin Screens */}
            <Stack.Screen name="AdminDashboard" component={AdminDashboard} options={{ title: 'Admin Panel' }} />
            <Stack.Screen name="PendingApprovals" component={PendingApprovals} options={{ title: 'User Approvals' }} />

            {/* Shared */}
            <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
        </Stack.Navigator>
    );
};

export default AppNavigator;
