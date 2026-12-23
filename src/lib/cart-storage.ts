export const CART_STORAGE_KEY = "pixelmart_cart_v1";
export const LEGACY_CART_STORAGE_KEYS = [
  "cart",
  "pixelmart_cart",
  "pixelmart_cart_v0",
];
export const CART_CLEARED_EVENT = "pixelmart:cart-cleared";
export const CART_UPDATED_EVENT = "pixelmart:cart-updated";

export function isCartStorageKey(key: string | null): key is string {
  if (!key) return false;
  return (
    key === CART_STORAGE_KEY ||
    LEGACY_CART_STORAGE_KEYS.includes(key) ||
    key.startsWith("pixelmart_cart_")
  );
}

function getCartKeys(storage: Storage): string[] {
  const keys: string[] = [];
  try {
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key && isCartStorageKey(key)) {
        keys.push(key);
      }
    }
  } catch {
    // ignore storage access errors
  }
  return keys;
}

/**
 * Removes every cart-related key from both localStorage and sessionStorage.
 * Used when signing out, switching users, or persisting a replacement cart.
 */
export function removeStoredCartKeys() {
  if (typeof window === "undefined") return;
  try {
    for (const key of getCartKeys(window.localStorage)) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // ignore storage access errors
  }
  try {
    for (const key of getCartKeys(window.sessionStorage)) {
      window.sessionStorage.removeItem(key);
    }
  } catch {
    // ignore storage access errors
  }
}

export function clearStoredCart() {
  if (typeof window === "undefined") return;
  removeStoredCartKeys();
  window.dispatchEvent(new Event(CART_CLEARED_EVENT));
  window.dispatchEvent(
    new CustomEvent(CART_UPDATED_EVENT, { detail: { items: [] } })
  );
}
