import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { products } from '../data/products';
import { CartItem, Product } from '../types/grocery';

const CART_STORAGE_KEY = 'jashwal_cart_v1';

export interface FlyParticle {
  id: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  label: string;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  totalMrp: number;
  totalSavings: number;
  bounceTick: number;
  flyParticles: FlyParticle[];
  getQuantity: (productId: string) => number;
  addItem: (product: Product, sourceEl?: HTMLElement | null) => void;
  incrementItem: (productId: string, sourceEl?: HTMLElement | null) => void;
  decrementItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<{ id: string; quantity: number }>;
    if (!Array.isArray(parsed)) return [];
    const productMap = new Map(products.map((p) => [p.id, p]));
    return parsed
      .map((entry) => {
        const prod = productMap.get(entry.id);
        if (!prod || !entry.quantity || entry.quantity <= 0) return null;
        return { product: prod, quantity: Math.floor(entry.quantity) };
      })
      .filter((x): x is CartItem => x !== null);
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadInitialCart);
  const [bounceTick, setBounceTick] = useState(0);
  const [flyParticles, setFlyParticles] = useState<FlyParticle[]>([]);

  useEffect(() => {
    try {
      const compact = items.map((item) => ({ id: item.product.id, quantity: item.quantity }));
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  const triggerFlyFeedback = useCallback((sourceEl?: HTMLElement | null, label = '+1') => {
    setBounceTick((t) => t + 1);
    if (!sourceEl) return;

    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const rect = sourceEl.getBoundingClientRect();
    const targetEl = document.getElementById('floating-cart-target');
    const targetRect = targetEl?.getBoundingClientRect();

    const startX = rect.left + rect.width / 2;
    const startY = rect.top + rect.height / 2;
    const endX = targetRect ? targetRect.left + 28 : window.innerWidth / 2;
    const endY = targetRect ? targetRect.top + targetRect.height / 2 : window.innerHeight - 40;

    const id = Date.now() + Math.random();
    setFlyParticles((prev) => [...prev, { id, startX, startY, endX, endY, label }]);

    setTimeout(() => {
      setFlyParticles((prev) => prev.filter((p) => p.id !== id));
    }, 360);
  }, []);

  const getQuantity = useCallback(
    (productId: string) => items.find((i) => i.product.id === productId)?.quantity ?? 0,
    [items]
  );

  const addItem = useCallback(
    (product: Product, sourceEl?: HTMLElement | null) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.product.id === product.id);
        if (existing) {
          return prev.map((i) =>
            i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
          );
        }
        return [...prev, { product, quantity: 1 }];
      });
      triggerFlyFeedback(sourceEl, '+1');
    },
    [triggerFlyFeedback]
  );

  const incrementItem = useCallback(
    (productId: string, sourceEl?: HTMLElement | null) => {
      setItems((prev) =>
        prev.map((i) => (i.product.id === productId ? { ...i, quantity: i.quantity + 1 } : i))
      );
      triggerFlyFeedback(sourceEl, '+1');
    },
    [triggerFlyFeedback]
  );

  const decrementItem = useCallback((productId: string) => {
    setItems((prev) =>
      prev
        .map((i) => (i.product.id === productId ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => {
    let totalItems = 0;
    let totalAmount = 0;
    let totalMrp = 0;
    for (const item of items) {
      totalItems += item.quantity;
      totalAmount += item.product.price * item.quantity;
      totalMrp += item.product.mrp * item.quantity;
    }
    return {
      totalItems,
      totalAmount,
      totalMrp,
      totalSavings: Math.max(0, totalMrp - totalAmount),
    };
  }, [items]);

  const value: CartContextValue = {
    items,
    ...totals,
    bounceTick,
    flyParticles,
    getQuantity,
    addItem,
    incrementItem,
    decrementItem,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
