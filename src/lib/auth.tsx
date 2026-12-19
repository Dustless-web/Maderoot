import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import type { User } from '../../shared/types';
import { api } from './api';

export interface SessionUser extends User {
  artisanProfileId?: number;
  artisanSlug?: string;
}

interface AuthCtx {
  user: SessionUser | null;
  loading: boolean;
  refresh: () => Promise<SessionUser | null>;
  login: (email: string, password: string, guestCart?: unknown[]) => Promise<SessionUser>;
  register: (name: string, email: string, password: string, guestCart?: unknown[]) => Promise<SessionUser>;
  logout: () => Promise<void>;
}

const Context = createContext<AuthCtx>(null!);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api<{ user: SessionUser | null }>('/api/auth/me');
      setUser(data.user);
      return data.user;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(async (email: string, password: string, guestCart?: unknown[]) => {
    const data = await api<{ user: SessionUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, cart: guestCart }),
    });
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (name: string, email: string, password: string, guestCart?: unknown[]) => {
    const data = await api<{ user: SessionUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, cart: guestCart }),
    });
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    await api('/api/auth/logout', { method: 'POST' });
    setUser(null);
  }, []);

  return <Context.Provider value={{ user, loading, refresh, login, register, logout }}>{children}</Context.Provider>;
}

export function useAuth() {
  return useContext(Context);
}
