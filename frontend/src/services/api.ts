import axios from 'axios';
import { store } from '../redux/store';

const api = axios.create({
    /** 
     * IP CONFIGURATION:
     * - RUN 'adb reverse tcp:5000 tcp:5000' (USB MUST BE PLUGGED IN)
     * - ONLY if using Wi-Fi (no USB): 'http://10.7.67.102:5000/api'
     **/
    baseURL: 'http://localhost:5000/api',
    timeout: 10000,
});

api.interceptors.request.use((config) => {
    console.log(`[API] Request: ${config.method?.toUpperCase()} ${config.url}`);
    const token = store.getState().auth.token;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    console.error('[API] Request Error:', error);
    return Promise.reject(error);
});

api.interceptors.response.use(
    (response) => {
        console.log(`[API] Response: ${response.status} from ${response.config.url}`);
        return response;
    },
    (error) => {
        if (error.code === 'ECONNABORTED') {
            console.error('[API] Timeout Error: Server took too long to respond.');
        } else if (error.message === 'Network Error') {
            console.error('[API] Network Error: Please check if your machine IP is correct and accessible from the device.');
        } else {
            console.error('[API] Response Error:', error.response?.data || error.message);
        }
        return Promise.reject(error);
    }
);

export default api;
