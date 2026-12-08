"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

export interface CartProduct {
  id: number;
  name: string;
  slug: string;
  price: number;
  image: string;
  category: string;
}

export interface CartItem extends CartProduct {
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  hydrated: boolean;
  toastMessage: string | null;
  addItem: (product: CartProduct, quantity?: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "kebab-kita-cart-v1";
const EMPTY_ITEMS: CartItem[] = [];

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedParsed: CartItem[] = EMPTY_ITEMS;

function readStorageSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_ITEMS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_ITEMS;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as CartItem[];
    cachedParsed = Array.isArray(parsed)
      ? parsed.filter(
          (item) =>
            typeof item.id === "number" &&
            typeof item.quantity === "number" &&
            item.quantity > 0
        )
      : EMPTY_ITEMS;
    return cachedParsed;
  } catch {
    return EMPTY_ITEMS;
  }
}

function writeStorage(nextItems: CartItem[]) {
  try {
    const serialized = JSON.stringify(nextItems);
    cachedRaw = serialized;
    cachedParsed = nextItems;
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota errors
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      listener();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_ITEMS;
}

function subscribeHydration() {
  return () => {};
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    subscribe,
    readStorageSnapshot,
    getServerSnapshot
  );
  const hydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const addItem = useCallback((product: CartProduct, quantity = 1) => {
    const safeQty = Math.max(1, Math.min(99, Math.floor(quantity)));
    const prev = readStorageSnapshot();
    const existing = prev.find((item) => item.id === product.id);
    const next = existing
      ? prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(99, item.quantity + safeQty) }
            : item
        )
      : [...prev, { ...product, quantity: safeQty }];

    writeStorage(next);
    setToastMessage(`${product.name} (${safeQty}x) ditambahkan ke keranjang`);
  }, []);

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    const prev = readStorageSnapshot();
    if (quantity <= 0) {
      writeStorage(prev.filter((item) => item.id !== productId));
      return;
    }
    const safeQty = Math.min(99, Math.floor(quantity));
    writeStorage(
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: safeQty } : item
      )
    );
  }, []);

  const removeItem = useCallback((productId: number) => {
    const prev = readStorageSnapshot();
    writeStorage(prev.filter((item) => item.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    writeStorage(EMPTY_ITEMS);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      totalPrice,
      hydrated,
      toastMessage,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      totalItems,
      totalPrice,
      hydrated,
      toastMessage,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full bg-[#563b2b] px-5 py-3 text-sm font-semibold text-[#faf6ef] shadow-xl ring-1 ring-[#c77b42]/40 transition-all"
        >
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#e39355]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart harus digunakan di dalam CartProvider");
  }
  return ctx;
}
