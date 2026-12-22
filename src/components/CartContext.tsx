import React, { createContext, useReducer, ReactNode, useEffect } from "react";
import { resolveProductImageUrl } from "../api/storeApi";

export const CartContext = createContext<any>(null);

const MAX_CART_ITEMS = 50;
const MAX_QUANTITY_PER_ITEM = 100;
// Cart prices are stored in piasters; this caps a unit at 1,000,000 EGP.
const MAX_UNIT_PRICE = 100_000_000;

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  [key: string]: unknown;
}

function sanitizeCartItem(item: any): CartItem | null {
  if (!item || typeof item !== "object" || Array.isArray(item)) return null;
  const id = typeof item.id === "string" ? item.id.trim() : "";
  const price = Number(item.price);
  const quantity = Number(item.quantity);
  if (
    !/^[A-Za-z0-9_-]{1,64}$/.test(id) ||
    !Number.isFinite(price) ||
    price < 0 ||
    price > MAX_UNIT_PRICE ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_QUANTITY_PER_ITEM
  ) {
    return null;
  }
  return {
    id,
    name: String(item.name || "").trim().slice(0, 160),
    price: Math.round(price),
    quantity,
    image: resolveProductImageUrl(String(item.image || "")),
  };
}

function sanitizeCartItems(items: unknown): CartItem[] {
  if (!Array.isArray(items)) return [];
  const byId = new Map<string, CartItem>();
  for (const rawItem of items.slice(0, MAX_CART_ITEMS * 2)) {
    const item = sanitizeCartItem(rawItem);
    if (!item) continue;
    const existing = byId.get(item.id);
    if (existing) {
      existing.quantity = Math.min(
        MAX_QUANTITY_PER_ITEM,
        existing.quantity + item.quantity
      );
    } else if (byId.size < MAX_CART_ITEMS) {
      byId.set(item.id, item);
    }
  }
  return [...byId.values()];
}

function cartState(cartItems: CartItem[]) {
  return {
    cartItems,
    total: cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    ),
  };
}

function loadInitialState() {
  if (typeof window === "undefined") return { cartItems: [], total: 0 };
  try {
    const savedState = localStorage.getItem("cartState");
    if (!savedState || savedState.length > 100_000) {
      return { cartItems: [], total: 0 };
    }
    const parsed = JSON.parse(savedState);
    return cartState(sanitizeCartItems(parsed?.cartItems));
  } catch {
    return { cartItems: [], total: 0 };
  }
}

const initialState = loadInitialState();

function cartReducer(state: any, action: any) {
  const currentItems = sanitizeCartItems(state.cartItems);
  let nextItems = currentItems;

  switch (action.type) {
    case "ADD": {
      const candidate = sanitizeCartItem({ ...action.item, quantity: 1 });
      if (!candidate) break;
      const existing = currentItems.find((item) => item.id === candidate.id);
      if (existing) {
        nextItems = currentItems.map((item) =>
          item.id === candidate.id
            ? {
                ...item,
                quantity: Math.min(
                  MAX_QUANTITY_PER_ITEM,
                  item.quantity + 1
                ),
              }
            : item
        );
      } else if (currentItems.length < MAX_CART_ITEMS) {
        nextItems = [...currentItems, candidate];
      }
      break;
    }
    case "REMOVE":
      nextItems = currentItems.filter((item) => item.id !== action.id);
      break;
    case "INCREASE_QUANTITY":
      nextItems = currentItems.map((item) =>
        item.id === action.id
          ? {
              ...item,
              quantity: Math.min(MAX_QUANTITY_PER_ITEM, item.quantity + 1),
            }
          : item
      );
      break;
    case "DECREASE_QUANTITY":
      nextItems = currentItems.map((item) =>
        item.id === action.id && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item
      );
      break;
    case "CLEAR":
      nextItems = [];
      break;
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }

  const newState = cartState(nextItems);
  try {
    localStorage.setItem("cartState", JSON.stringify(newState));
  } catch {
    // Cart persistence is best-effort if storage is unavailable/full.
  }
  return newState;
}

export const CartProvider = ({
  children,
  cookieConsent,
}: {
  children: ReactNode;
  cookieConsent: string;
}) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  useEffect(() => {
    // The cart is essential store functionality, so it must survive a refresh
    // whether or not optional analytics cookies were accepted.
    try {
      localStorage.setItem("cartState", JSON.stringify(state));
    } catch {
      // Ignore unavailable/full storage.
    }
  }, [state, cookieConsent]);

  return (
    <CartContext.Provider value={{ state, dispatch }}>
      {children}
    </CartContext.Provider>
  );
};
