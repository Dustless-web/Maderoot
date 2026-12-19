import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { api } from './api';
import { useAuth } from './auth';
import { useToast } from './toast';

interface WishlistCtx {
  ids: Set<number>;
  has: (productId: number) => boolean;
  toggle: (productId: number) => Promise<void>;
  refresh: () => Promise<void>;
}

const Context = createContext<WishlistCtx>({ ids: new Set(), has: () => false, toggle: async () => {}, refresh: async () => {} });

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const toast = useToast();
  const [ids, setIds] = useState<Set<number>>(new Set());

  const refresh = useCallback(async () => {
    if (!user) {
      setIds(new Set());
      return;
    }
    try {
      const res = await api<{ ids: number[] }>('/api/account/wishlist/ids');
      setIds(new Set(res.ids));
    } catch {
      /* ignore */
    }
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const toggle = useCallback(
    async (productId: number) => {
      if (!user) {
        toast.push('Sign in to save pieces to My Roots.', 'error');
        return;
      }
      try {
        const res = await api<{ wishlisted: boolean; message: string }>(`/api/account/wishlist/${productId}`, { method: 'POST' });
        setIds((prev) => {
          const next = new Set(prev);
          if (res.wishlisted) next.add(productId);
          else next.delete(productId);
          return next;
        });
        toast.push(res.message);
      } catch (e: any) {
        toast.push(e?.message || 'Could not update saved pieces.', 'error');
      }
    },
    [user, toast],
  );

  return <Context.Provider value={{ ids, has: (id) => ids.has(id), toggle, refresh }}>{children}</Context.Provider>;
}

export function useWishlist() {
  return useContext(Context);
}
