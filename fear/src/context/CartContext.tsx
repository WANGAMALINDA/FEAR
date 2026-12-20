import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartLine, Size } from "../types";
import { useCatalog } from "./CatalogContext";

// This module intentionally exports both the provider component and its hook.
/* eslint-disable react-refresh/only-export-components */

interface CartContextValue {
  lines: CartLine[];
  addLine: (productId: string, size: Size, quantity?: number) => void;
  removeLine: (productId: string, size: Size) => void;
  updateQuantity: (productId: string, size: Size, quantity: number) => void;
  clear: () => void;
  count: number;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "fear-cart-v1";

function readStoredCart(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { products } = useCatalog();
  const [lines, setLines] = useState<CartLine[]>(() => readStoredCart());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // storage unavailable — cart just won't persist across reloads
    }
  }, [lines]);

  const addLine: CartContextValue["addLine"] = (productId, size, quantity = 1) => {
    setLines((prev) => {
      const existing = prev.find(
        (line) => line.productId === productId && line.size === size
      );
      if (existing) {
        return prev.map((line) =>
          line === existing
            ? { ...line, quantity: line.quantity + quantity }
            : line
        );
      }
      return [...prev, { productId, size, quantity }];
    });
  };

  const removeLine: CartContextValue["removeLine"] = (productId, size) => {
    setLines((prev) =>
      prev.filter((line) => !(line.productId === productId && line.size === size))
    );
  };

  const updateQuantity: CartContextValue["updateQuantity"] = (
    productId,
    size,
    quantity
  ) => {
    if (quantity <= 0) {
      removeLine(productId, size);
      return;
    }
    setLines((prev) =>
      prev.map((line) =>
        line.productId === productId && line.size === size
          ? { ...line, quantity }
          : line
      )
    );
  };

  const clear = () => setLines([]);

  const count = useMemo(
    () => lines.reduce((sum, line) => sum + line.quantity, 0),
    [lines]
  );

  const subtotal = useMemo(
    () =>
      lines.reduce((sum, line) => {
        const product = products.find((item) => item.id === line.productId);
        return sum + (product ? product.price * line.quantity : 0);
      }, 0),
    [lines, products]
  );

  return (
    <CartContext.Provider
      value={{ lines, addLine, removeLine, updateQuantity, clear, count, subtotal }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
