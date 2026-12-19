import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import type { CartResponse, SelectionInput } from '../../shared/types';
import { FREE_SHIPPING_THRESHOLD } from '../../shared/constants';
import { api } from './api';
import { useAuth } from './auth';

const GUEST_KEY = 'maderoot_guest_cart_v1';

export interface GuestLine {
  productId: number;
  quantity: number;
  selections?: SelectionInput;
}

const EMPTY_CART: CartResponse = {
  lines: [],
  totals: { subtotal: 0, itemCount: 0, freeShippingThreshold: FREE_SHIPPING_THRESHOLD, amountToFreeShipping: FREE_SHIPPING_THRESHOLD },
};

export function readGuestCart(): GuestLine[] {
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    return raw ? (JSON.parse(raw) as GuestLine[]) : [];
  } catch {
    return [];
  }
}

export function clearGuestCart(): void {
  try {
    localStorage.removeItem(GUEST_KEY);
  } catch {
    /* ignore */
  }
}

function writeGuestCart(lines: GuestLine[]) {
  try {
    localStorage.setItem(GUEST_KEY, JSON.stringify(lines));
  } catch {
    /* ignore */
  }
}

interface CartCtx {
  cart: CartResponse;
  open: boolean;
  setOpen: (v: boolean) => void;
  loading: boolean;
  refresh: () => Promise<void>;
  addItem: (productId: number, quantity: number, selections: SelectionInput) => Promise<void>;
  updateQty: (lineId: number | string, productId: number, quantity: number, selections?: SelectionInput) => Promise<void>;
  removeItem: (lineId: number | string, productId: number) => Promise<void>;
  clearLocal: () => void;
}

const Context = createContext<CartCtx>(null!);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState<CartResponse>(EMPTY_CART);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      if (user) {
        const res = await api<CartResponse>('/api/cart');
        setCart(res);
      } else {
        const raw = readGuestCart();
        if (raw.length === 0) {
          setCart(EMPTY_CART);
        } else {
          const res = await api<CartResponse>('/api/cart/resolve', {
            method: 'POST',
            body: JSON.stringify({ items: raw }),
          });
          setCart(res);
        }
      }
    } catch {
      /* keep current */
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) void refresh();
  }, [authLoading, refresh]);

  const addItem = useCallback(
    async (productId: number, quantity: number, selections: SelectionInput) => {
      if (user) {
        const res = await api<CartResponse>('/api/cart/items', {
          method: 'POST',
          body: JSON.stringify({ productId, quantity, selections }),
        });
        setCart(res);
        setOpen(true);
        return;
      }
      const key = JSON.stringify(selections || {});
      const list = readGuestCart();
      const idx = list.findIndex((l) => l.productId === productId && JSON.stringify(l.selections || {}) === key);
      if (idx >= 0) list[idx].quantity = Math.min(10, list[idx].quantity + quantity);
      else list.push({ productId, quantity, selections });
      // Validate server-side via /resolve before committing
      const res = await api<CartResponse>('/api/cart/resolve', {
        method: 'POST',
        body: JSON.stringify({ items: list }),
      });
      writeGuestCart(list);
      setCart(res);
      setOpen(true);
    },
    [user],
  );

  const updateQty = useCallback(
    async (lineId: number | string, productId: number, quantity: number) => {
      if (user && typeof lineId === 'number') {
        const res = await api<CartResponse>(`/api/cart/items/${lineId}`, {
          method: 'PATCH',
          body: JSON.stringify({ quantity }),
        });
        setCart(res);
        return;
      }
      const list = readGuestCart()
        .map((l) => (l.productId === productId ? { ...l, quantity } : l))
        .filter((l) => l.quantity > 0);
      writeGuestCart(list);
      await refresh();
    },
    [user, refresh],
  );

  const removeItem = useCallback(
    async (lineId: number | string, productId: number) => {
      if (user && typeof lineId === 'number') {
        const res = await api<CartResponse>(`/api/cart/items/${lineId}`, { method: 'DELETE' });
        setCart(res);
        return;
      }
      const list = readGuestCart().filter((l) => l.productId !== productId);
      writeGuestCart(list);
      await refresh();
    },
    [user, refresh],
  );

  const clearLocal = useCallback(() => {
    clearGuestCart();
    setCart(EMPTY_CART);
  }, []);

  return (
    <Context.Provider value={{ cart, open, setOpen, loading, refresh, addItem, updateQty, removeItem, clearLocal }}>
      {children}
    </Context.Provider>
  );
}

export function useCart() {
  return useContext(Context);
}
