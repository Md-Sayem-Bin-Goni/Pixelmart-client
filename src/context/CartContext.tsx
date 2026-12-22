"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Product } from "@/types";

export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  thumbnailUrl: string;
  fileType: string;
  sellerName: string;
  unitPrice: number;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

const CART_STORAGE_KEY = "pixelmart_cart_v1";
const CART_CLEARED_EVENT = "pixelmart:cart-cleared";
const CartContext = createContext<CartContextValue | null>(null);

export function clearStoredCart() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(CART_STORAGE_KEY);
  } catch {
    // ignore storage access errors
  }
  window.dispatchEvent(new Event(CART_CLEARED_EVENT));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore quota errors
    }
  }, [items, hydrated]);

  useEffect(() => {
    const handleExternalClear = () => setItems([]);
    window.addEventListener(CART_CLEARED_EVENT, handleExternalClear);
    return () => window.removeEventListener(CART_CLEARED_EVENT, handleExternalClear);
  }, []);

  const addItem = (product: Product, quantity = 1) => {
    const unitPrice =
      product.discountPrice !== undefined &&
      product.discountPrice !== null &&
      product.discountPrice >= 0
        ? product.discountPrice
        : product.price;

    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product._id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product._id
            ? { ...i, quantity: Math.min(20, i.quantity + quantity) }
            : i
        );
      }
      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          slug: product.slug,
          thumbnailUrl: product.thumbnailUrl,
          fileType: product.fileType,
          sellerName: product.sellerName,
          unitPrice,
          quantity: Math.min(20, Math.max(1, quantity)),
        },
      ];
    });
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId
          ? { ...i, quantity: Math.min(20, quantity) }
          : i
      )
    );
  };

  const clearCart = () => setItems([]);

  const value = useMemo(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = Number(
      items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0).toFixed(2)
    );
    return { items, totalItems, subtotal, addItem, removeItem, updateQuantity, clearCart };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}