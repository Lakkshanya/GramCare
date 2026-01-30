import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../../services/api';
import { Alert } from 'react-native';
import EncryptedStorage from 'react-native-encrypted-storage';

export const sendOtp = createAsyncThunk('auth/sendOtp', async (phone: string, { rejectWithValue }) => {
    try {
        console.log(`[Auth] Attempting to send OTP for: ${phone}`);
        const response = await api.post('/auth/signup', { phone });
        console.log('[Auth] OTP Signup Response:', response.data);
        return response.data;
    } catch (error: any) {
        console.error('[Auth] sendOtp Error:', error.message);
        return rejectWithValue(error.response?.data?.message || 'Failed to send OTP. Check Connection.');
    }
});

export const verifyOtp = createAsyncThunk('auth/verifyOtp', async ({ phone, otp }: { phone: string; otp: string }, { rejectWithValue }) => {
    try {
        console.log(`[Auth] Verifying OTP for: ${phone}`);
        const response = await api.post('/auth/verify-otp', { phone, otp });
        console.log('[Auth] Verify OTP Success');
        // Save session
        await EncryptedStorage.setItem('user_session', JSON.stringify(response.data));
        return response.data;
    } catch (error: any) {
        console.error('[Auth] verifyOtp Error:', error.message);
        return rejectWithValue(error.response?.data?.message || 'Invalid OTP or Connection Error');
    }
});

export const updateRole = createAsyncThunk('auth/updateRole', async (role: string, { rejectWithValue }) => {
    try {
        const response = await api.post('/auth/role', { role });
        return response.data; // { user }
    } catch (error: any) {
        return rejectWithValue(error.response?.data?.message || 'Failed to update role');
    }
});

interface AuthState {
    token: string | null;
    user: any | null;
    role: 'Mediator' | 'Doctor' | 'Admin' | null;
    loading: boolean;
    error: string | null;
}

const initialState: AuthState = {
    token: null,
    user: null,
    role: null,
    loading: false,
    error: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setAuthData: (state, action: PayloadAction<{ token: string; user: any; role: any }>) => {
            state.token = action.payload.token;
            state.user = action.payload.user;
            state.role = action.payload.role;
        },
        logout: (state) => {
            state.token = null;
            state.user = null;
            state.role = null;
        },
        clearError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // Send OTP
            .addCase(sendOtp.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(sendOtp.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(sendOtp.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
                Alert.alert("Error", action.payload as string);
            })
            // Verify OTP
            .addCase(verifyOtp.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(verifyOtp.fulfilled, (state, action) => {
                state.loading = false;
                state.token = action.payload.token;
                state.user = action.payload.user;
                state.role = action.payload.user.role;
            })
            .addCase(verifyOtp.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
                Alert.alert("Error", action.payload as string);
            })
            // Update Role
            .addCase(updateRole.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateRole.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload.user;
                state.role = action.payload.user.role;
            })
            .addCase(updateRole.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
                Alert.alert("Error", action.payload as string);
            });
    }
});

export const { setAuthData, logout, clearError } = authSlice.actions;
export default authSlice.reducer;
