import axios from 'axios';
import { useAuthStore } from '../store/authStore';

// We assume the backend is running locally alongside Vite (e.g., Vite on 5173, Express on 5000)
export const api = axios.create({
    baseURL: 'http://localhost:5000/api', // Configure with env in prod
});

// Interceptor to inject JWT from Zustand store into every request automatically
api.interceptors.request.use((config) => {
    const token = useAuthStore.getState().token;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});
