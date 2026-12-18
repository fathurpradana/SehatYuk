import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
    fetchMe,
    getAuthToken,
    loginAccount,
    logoutAccount,
    registerAccount,
    setAuthToken,
} from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(() => Boolean(getAuthToken()));

    const refreshUser = useCallback(async (signal) => {
        if (!getAuthToken()) {
            setUser(null);
            return null;
        }

        const response = await fetchMe(signal);
        const nextUser = response.data?.user || null;
        setUser(nextUser);
        return nextUser;
    }, []);

    useEffect(() => {
        const token = getAuthToken();
        if (!token) {
            return undefined;
        }

        const controller = new AbortController();

        fetchMe(controller.signal)
            .then((response) => {
                setUser(response.data?.user || null);
            })
            .catch((error) => {
                if (error.name === 'AbortError') {
                    return;
                }
                setAuthToken(null);
                setUser(null);
            })
            .finally(() => {
                setLoading(false);
            });

        return () => controller.abort();
    }, []);

    const login = useCallback(async (credentials) => {
        const response = await loginAccount(credentials);
        const token = response.data?.token;
        const nextUser = response.data?.user || null;

        setAuthToken(token);
        setUser(nextUser);
        return nextUser;
    }, []);

    const register = useCallback(async (payload) => {
        const response = await registerAccount(payload);
        return response.data?.user || null;
    }, []);

    const logout = useCallback(async () => {
        try {
            if (getAuthToken()) {
                await logoutAccount();
            }
        } catch {
            // Clear local session even if token was already expired on server.
        } finally {
            setAuthToken(null);
            setUser(null);
        }
    }, []);

    const value = useMemo(
        () => ({
            user,
            loading,
            isAuthenticated: Boolean(user),
            isAdmin: user?.role === 'admin',
            login,
            register,
            logout,
            refreshUser,
        }),
        [user, loading, login, register, logout, refreshUser]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth harus dipanggil di dalam AuthProvider.');
    }

    return context;
}
