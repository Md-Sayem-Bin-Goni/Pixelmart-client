"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Product } from "@/types";
import { useAuth } from "@/context/AuthContext";
import {
  CART_CLEARED_EVENT,
  CART_STORAGE_KEY,
  CART_UPDATED_EVENT,
  clearStoredCart,
  removeStoredCartKeys,
} from "@/lib/cart-storage";

export { clearStoredCart };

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
  itemCount: number;
  cartCount: number;
  subtotal: number;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  refreshCart: () => CartItem[];
}

const CartContext = createContext<CartContextValue | null>(null);

export interface CartItemKeySource {
  productId?: string | null;
  _id?: string | null;
  slug?: string | null;
}

/**
 * Single canonical identity for every cart line, whether it is a Product
 * (from the API) or a stored CartItem.
 */
export function getItemKey(item: CartItemKeySource | null | undefined): string {
  if (!item) return "";
  return String(item.productId || item._id || item.slug || "").trim();
}

function asString(value: unknown): string {
  if (value === null || value === undefined) return "";
  return typeof value === "string" ? value : String(value);
}

function clampQuantity(value: unknown): number {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 1;
  return Math.min(20, Math.max(1, Math.floor(numeric)));
}

function normalizeCartItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];

  const byKey = new Map<string, CartItem>();
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Record<string, unknown>;
    const key = getItemKey({
      productId: asString(record.productId),
      _id: asString(record._id),
      slug: asString(record.slug),
    });
    if (!key) continue;

    const existing = byKey.get(key);
    if (existing) {
      // Deduplicate without adding quantities: duplicate storage entries must
      // never inflate the badge count. Only fill in missing metadata.
      if (!existing.name) existing.name = asString(record.name) || "Digital Asset";
      if (!existing.slug) existing.slug = asString(record.slug);
      if (!existing.thumbnailUrl) {
        existing.thumbnailUrl = asString(record.thumbnailUrl);
      }
      if (!existing.fileType) existing.fileType = asString(record.fileType) || "ZIP";
      if (!existing.sellerName) {
        existing.sellerName = asString(record.sellerName);
      }
      continue;
    }

    byKey.set(key, {
      productId: key,
      name: asString(record.name || record.title) || "Digital Asset",
      slug: asString(record.slug),
      thumbnailUrl: asString(record.thumbnailUrl),
      fileType: asString(record.fileType) || "ZIP",
      sellerName: asString(record.sellerName),
      unitPrice: Number(record.unitPrice ?? record.price ?? 0),
      quantity: clampQuantity(record.quantity),
    });
  }

  return Array.from(byKey.values());
}

function persistCartItems(items: CartItem[]) {
  if (typeof window === "undefined") return;
  try {
    if (items.length === 0) {
      removeStoredCartKeys();
    } else {
      removeStoredCartKeys();
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    }
  } catch {
    // ignore quota/storage access errors
  }
  window.dispatchEvent(
    new CustomEvent(CART_UPDATED_EVENT, { detail: { items } })
  );
}

function readStoredCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const saved = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!saved) return [];
    return normalizeCartItems(JSON.parse(saved) as unknown);
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const userId = user?.id ?? null;
  const [items, setItems] = useState<CartItem[]>([]);
  const itemsRef = useRef<CartItem[]>([]);
  const hydratedRef = useRef(false);
  const lastUserIdRef = useRef<string | null | undefined>(undefined);

  const resetCartState = useCallback(() => {
    removeStoredCartKeys();
    itemsRef.current = [];
    setItems([]);
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent(CART_UPDATED_EVENT, { detail: { items: [] } })
      );
    }
  }, []);

  // Single write path: functional state update + immediate persistence of the
  // exact resulting array to the one canonical localStorage key.
  const updateItems = useCallback(
    (
      updater: (prev: CartItem[]) => CartItem[],
      options: { persist?: boolean } = {}
    ) => {
      setItems((prev) => {
        const next = normalizeCartItems(updater(prev));
        itemsRef.current = next;
        if (options.persist !== false && hydratedRef.current) {
          persistCartItems(next);
        }
        return next;
      });
    },
    []
  );

  // One-time hydration after the auth session resolves. Signed-out visitors
  // always start with an empty cart and no leftover storage. Guarded so Strict
  // Mode's double effect invocation never writes an empty cart over stored data.
  useEffect(() => {
    if (typeof window === "undefined" || isAuthLoading) return;
    if (hydratedRef.current) return;
    const id = window.setTimeout(() => {
      if (hydratedRef.current) return;
      hydratedRef.current = true;

      if (!userId) {
        removeStoredCartKeys();
        itemsRef.current = [];
        setItems([]);
        return;
      }

      const stored = readStoredCart();
      itemsRef.current = stored;
      setItems(stored);

      if (stored.length > 0) {
        // Rewrites deduplicated/normalized data and drops legacy/duplicate keys.
        persistCartItems(stored);
      } else {
        removeStoredCartKeys();
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, [isAuthLoading, userId]);

  // Reset immediately whenever the authenticated user signs out or changes.
  useEffect(() => {
    if (isAuthLoading) return;
    const previousUserId = lastUserIdRef.current;
    lastUserIdRef.current = userId;

    const shouldReset =
      (previousUserId === undefined && userId === null) ||
      (previousUserId !== undefined && previousUserId !== userId);
    if (!shouldReset) return;

    const id = window.setTimeout(() => {
      resetCartState();
    }, 0);
    return () => window.clearTimeout(id);
  }, [isAuthLoading, userId, resetCartState]);

  useEffect(() => {
    const handleExternalClear = () => {
      itemsRef.current = [];
      setItems([]);
    };

    const handleStorageSync = (event: StorageEvent) => {
      if (event.key !== CART_STORAGE_KEY) return;
      if (!event.newValue) {
        itemsRef.current = [];
        setItems([]);
        return;
      }
      try {
        const next = normalizeCartItems(JSON.parse(event.newValue) as unknown);
        itemsRef.current = next;
        setItems(next);
      } catch {
        // ignore malformed cross-tab storage updates
      }
    };

    window.addEventListener(CART_CLEARED_EVENT, handleExternalClear);
    window.addEventListener("storage", handleStorageSync);
    return () => {
      window.removeEventListener(CART_CLEARED_EVENT, handleExternalClear);
      window.removeEventListener("storage", handleStorageSync);
    };
  }, []);

  const refreshCart = useCallback(() => {
    if (typeof window === "undefined") return itemsRef.current;
    const stored = readStoredCart();
    itemsRef.current = stored;
    setItems(stored);
    return stored;
  }, []);

  const addItem = useCallback(
    (product: Product, quantity = 1) => {
      const productId = getItemKey(product);
      if (!productId) return;

      const unitPrice =
        product.discountPrice !== undefined &&
        product.discountPrice !== null &&
        product.discountPrice >= 0
          ? product.discountPrice
          : product.price;
      const addedQuantity = clampQuantity(quantity);

      updateItems((prev) => {
        const existingIndex = prev.findIndex(
          (item) =>
            getItemKey(item) === productId ||
            Boolean(product.slug && item.slug === product.slug)
        );

        if (existingIndex >= 0) {
          // Digital assets are single-license lines. Re-adding an existing
          // product refreshes its metadata/price but never duplicates the line
          // or accumulates quantity on repeated Add to Cart clicks.
          return prev.map((item, index) =>
            index === existingIndex
              ? {
                  ...item,
                  productId,
                  name: product.name || item.name,
                  slug: product.slug || item.slug,
                  thumbnailUrl: product.thumbnailUrl || item.thumbnailUrl,
                  fileType: product.fileType || item.fileType,
                  sellerName: product.sellerName || item.sellerName,
                  unitPrice,
                  quantity: Math.max(item.quantity, addedQuantity),
                }
              : item
          );
        }

        return [
          ...prev,
          {
            productId,
            name: product.name,
            slug: product.slug || "",
            thumbnailUrl: product.thumbnailUrl || "",
            fileType: product.fileType || "ZIP",
            sellerName: product.sellerName || "",
            unitPrice,
            quantity: addedQuantity,
          },
        ];
      });
    },
    [updateItems]
  );

  const removeItem = useCallback(
    (productId: string) => {
      const targetId = String(productId || "").trim();
      if (!targetId) return;
      updateItems((prev) =>
        prev.filter((item) => {
          const key = getItemKey(item);
          return key !== targetId && (!item.slug || item.slug !== targetId);
        })
      );
    },
    [updateItems]
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      const targetId = String(productId || "").trim();
      if (!targetId) return;

      if (quantity <= 0) {
        removeItem(targetId);
        return;
      }

      const nextQuantity = clampQuantity(quantity);
      updateItems((prev) =>
        prev.map((item) =>
          getItemKey(item) === targetId ||
          (item.slug && item.slug === targetId)
            ? { ...item, quantity: nextQuantity }
            : item
        )
      );
    },
    [updateItems, removeItem]
  );

  const clearCart = useCallback(() => {
    resetCartState();
  }, [resetCartState]);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + (item.quantity ?? 1), 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      Number(
        items
          .reduce(
            (sum, item) => sum + item.unitPrice * (item.quantity ?? 1),
            0
          )
          .toFixed(2)
      ),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalItems: itemCount,
      itemCount,
      cartCount: itemCount,
      subtotal,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      refreshCart,
    }),
    [
      items,
      itemCount,
      subtotal,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      refreshCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
