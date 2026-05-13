'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { type ThemeProviderProps } from 'next-themes';
import { AuthContextType, User } from '@/types';


const API_URL = process.env.NEXT_PUBLIC_API_URL;

export function AppProvider({ children, ...props }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        staleTime: 60 * 1000,
                        refetchOnWindowFocus: false,
                        retry: 1,
                    },
                },
            }),
    );

    useEffect(() => {
        const loadUser = async () => {
            const savedToken = Cookies.get('auth_token');
            if (savedToken) {
                try {
                    const response = await fetch(`${API_URL}/auth/profile`, {
                        headers: {
                            Authorization: `Bearer ${savedToken}`,
                        },
                    });

                    if (response.ok) {
                        const data = await response.json();
                        setUser(data.data);
                        setToken(savedToken);
                    } else {
                        // Token không hợp lệ, xóa đi
                        Cookies.remove('auth_token');
                    }
                } catch (error) {
                    console.error('Failed to load user:', error);
                    Cookies.remove('auth_token');
                }
            }
            setIsLoading(false);
        };

        loadUser();
    }, []);

    const login = async (email: string, password: string) => {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Login failed');
        }

        const data = await response.json();
        setUser(data.data.user);
        setToken(data.data.token);
        Cookies.set('auth_token', data.data.token, { expires: 7 }); // 7 days
    };

    const register = async (email: string, password: string, name: string) => {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password, name }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Registration failed');
        }

        const data = await response.json();
        setUser(data.data.user);
        setToken(data.data.token);
        Cookies.set('auth_token', data.data.token, { expires: 7 });
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        Cookies.remove('auth_token');
        router.push('/');
    };

    const value: AuthContextType = {
        user,
        token,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'ADMIN',
        isLoading,
    };

    return (
        <NextThemesProvider {...props}>
            <AuthContext.Provider value={value}>
                <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
            </AuthContext.Provider>
        </NextThemesProvider>
    );
}


export const AuthContext = createContext<AuthContextType | undefined>(undefined);