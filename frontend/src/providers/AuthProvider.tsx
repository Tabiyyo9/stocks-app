import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { api } from '../lib/api';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { setAuth, logout } = useAuthStore();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // First check session
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session) {
                // Fetch user data from our backend with the current JWT to determine role and allowed plants
                syncUserWithBackend(session.access_token);
            } else {
                setLoading(false);
            }
        });

        // Listen for Auth changes in Supabase
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session) {
                syncUserWithBackend(session.access_token);
            } else {
                logout();
                setLoading(false);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const syncUserWithBackend = async (token: string) => {
        try {
            // Let's assume we have a quick `/api/auth/me` endpoint in backend that returns req.user
            // For Phase 4 initial, if we don't have it yet, we can deduce from JWT or make a dummy request to /api/stocks
            // We'll create a dedicated validation endpoint in Express next.
            const res = await api.get('http://localhost:5000/api/auth/me', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAuth(res.data, token); // user obj containing { id, role, allowedPlants }
        } catch (error) {
            console.error("Failed to sync auth with backend", error);
            logout();
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="h-screen w-screen flex justify-center items-center bg-gray-50 text-gray-800">Ceking Sesi...</div>;
    }

    return <>{children}</>;
};
