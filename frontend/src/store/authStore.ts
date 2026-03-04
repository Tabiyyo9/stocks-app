import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Example: later we will store auth user state
interface AuthState {
    user: any | null;
    token: string | null;
    activePlant: string | null;
    setAuth: (user: any, token: string) => void;
    setActivePlant: (plant: string) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            activePlant: null,
            setAuth: (user, token) => set({ user, token }),
            setActivePlant: (plant) => set({ activePlant: plant }),
            logout: () => set({ user: null, token: null, activePlant: null }),
        }),
        {
            name: 'cs-auth-storage',
        }
    )
);
