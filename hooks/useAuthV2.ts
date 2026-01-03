
import useSWR from 'swr';
import { useState } from 'react';

const fetcher = (url: string) => fetch(url, { credentials: 'include' }).then((res) => res.json());

interface User {
    id: string;
    email: string;
    name?: string;
    freeTripsUsed: number;
    createdAt: string;
}

interface Session {
    authenticated: boolean;
    user: User | null;
}

interface AuthResult {
    success: boolean;
    error?: string;
    user?: User;
}

export function useAuthV2() {
    const { data: session, error, mutate } = useSWR<Session>('/api/auth/session-v2', fetcher);
    const [loading, setLoading] = useState(false);

    const login = async (email: string, password: string): Promise<AuthResult> => {
        setLoading(true);
        try {
            const res = await fetch('/api/auth/login-v2', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json();

            if (res.ok) {
                await mutate(); // Refresh session
                return { success: true, user: data.user };
            } else {
                return { success: false, error: data.error || 'Login failed' };
            }
        } catch (err) {
            console.error('Login error:', err);
            return { success: false, error: 'Unable to connect to the server. Please check your internet connection.' };
        } finally {
            setLoading(false);
        }
    };

    const signup = async (email: string, password: string, name?: string, referralCode?: string): Promise<AuthResult> => {
        setLoading(true);
        try {
            const res = await fetch('/api/auth/signup-v2', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ email, password, name, referralCode }),
            });
            const data = await res.json();

            if (res.status === 201) {
                await mutate(); // Refresh session
                return { success: true, user: data.user };
            } else {
                return { success: false, error: data.error || 'Signup failed. Please try again.' };
            }
        } catch (err) {
            console.error('Signup error:', err);
            return { success: false, error: 'Unable to connect to the server. Please check your internet connection.' };
        } finally {
            setLoading(false);
        }
    };

    const logout = async (): Promise<void> => {
        setLoading(true);
        try {
            await fetch('/api/auth/logout-v2', { method: 'POST' });
            await mutate({ authenticated: false, user: null }, false); // Clear session locally
        } finally {
            setLoading(false);
        }
    };

    return {
        user: session?.user ?? null,
        isAuthenticated: session?.authenticated ?? false,
        isLoading: !session && !error,
        isActionLoading: loading,
        login,
        signup,
        logout,
    };
}
