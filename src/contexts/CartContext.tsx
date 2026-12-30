import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { ALL_ACCESS_PRICE } from "@/lib/pricing";

export type CartLicense = "regular" | "extended" | "source";

export interface CartItem {
  id: string;
  title: string;
  image: string;
  /** Base website template price. */
  price: number;
  /** Price of the source-code add-on for this template. */
  sourcePrice?: number;
  license: CartLicense;
}

/** What one cart line costs, given its license choice. */
export const cartItemTotal = (item: CartItem): number => {
  const sourcePrice = Number(item.sourcePrice ?? 0);
  if (item.license === "extended") return Number(item.price) + sourcePrice;
  if (item.license === "source") return sourcePrice;
  return Number(item.price);
};

export const cartItemLicenseLabelKey = (license: CartLicense): string =>
  license === "extended"
    ? "checkout.licenseExtended"
    : license === "source"
      ? "checkout.licenseSource"
      : "checkout.licenseRegular";

interface CartContextType {
  items: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  updateLicense: (id: string, license: CartLicense) => void;
  clearCart: () => void;
  isInCart: (id: string) => boolean;
  totalItems: number;
  totalPrice: number;
  isAllAccess: boolean;
  setAllAccess: (value: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// v2: cart lines now carry sourcePrice; discard pre-split carts so totals match server pricing.
const CART_STORAGE_KEY = "template-marketplace-cart-v2";

const normalizeItem = (raw: unknown): CartItem | null => {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<CartItem>;
  if (!item.id || !item.title) return null;
  const license: CartLicense =
    item.license === "extended" || item.license === "source" ? item.license : "regular";
  return {
    id: item.id,
    title: item.title,
    image: item.image ?? "",
    price: Number(item.price ?? 0),
    sourcePrice: Number(item.sourcePrice ?? 0),
    license,
  };
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  // Render the same empty cart on the server and during the hydration pass.
  // Reading localStorage in the initializer makes the first client render
  // differ from the SSR markup whenever a cart is already stored.
  const [items, setItems] = useState<CartItem[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [isAllAccess, setIsAllAccess] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setItems(parsed.map(normalizeItem).filter((i): i is CartItem => !!i));
        }
      }
    } catch {
      // Ignore corrupted storage and start with an empty cart.
    }
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items, storageReady]);

  const addToCart = (item: CartItem) => {
    if (isAllAccess) setIsAllAccess(false);
    setItems((prev) => {
      const exists = prev.find((i) => i.id === item.id);
      if (exists) {
        return prev.map((i) =>
          i.id === item.id
            ? {
                ...i,
                license: item.license,
                price: item.price,
                sourcePrice: item.sourcePrice ?? i.sourcePrice ?? 0,
              }
            : i
        );
      }
      return [...prev, { ...item, sourcePrice: item.sourcePrice ?? 0 }];
    });
  };

  const removeFromCart = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateLicense = (id: string, license: CartLicense) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, license } : item))
    );
  };

  const clearCart = () => {
    setItems([]);
    setIsAllAccess(false);
  };

  const isInCart = (id: string) => {
    return items.some((item) => item.id === id);
  };

  const setAllAccess = (value: boolean) => {
    if (value) {
      setItems([]);
    }
    setIsAllAccess(value);
  };

  const totalItems = isAllAccess ? 1 : items.length;
  const totalPrice = isAllAccess ? ALL_ACCESS_PRICE : items.reduce((sum, item) => sum + cartItemTotal(item), 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateLicense,
        clearCart,
        isInCart,
        totalItems,
        totalPrice,
        isAllAccess,
        setAllAccess,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
