import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, getStoredToken, setStoredToken } from '../services/api';
import type { ThemeMode, User } from '../types/cv';
import { useTheme } from './ThemeContext';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateProfile: (payload: { fullName?: string; preferredTheme?: ThemeMode }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get<{ success: boolean; user: User }>('/auth/me')
      .then((res) => {
        setUser(res.user);
      })
      .catch(() => {
        setStoredToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await api.post<AuthResponse>('/auth/login', { email, password });
      setStoredToken(res.token);
      setUser(res.user);
      if (res.user.preferredTheme) {
        setTheme(res.user.preferredTheme);
      }
    },
    [setTheme],
  );

  const register = useCallback(
    async (fullName: string, email: string, password: string) => {
      const res = await api.post<AuthResponse>('/auth/register', {
        fullName,
        email,
        password,
        preferredTheme: theme,
      });
      setStoredToken(res.token);
      setUser(res.user);
    },
    [theme],
  );

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (payload: { fullName?: string; preferredTheme?: ThemeMode }) => {
      const res = await api.put<{ success: boolean; user: User }>('/auth/profile', payload);
      setUser(res.user);
      if (payload.preferredTheme) {
        setTheme(payload.preferredTheme);
      }
    },
    [setTheme],
  );

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
