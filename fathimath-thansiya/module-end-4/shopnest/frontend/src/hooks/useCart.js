import { createContext, useContext } from "react";

// The context lives beside its hook, mirroring `useAuth`, so the provider
// file only exports a component and stays fast-refresh friendly.
export const CartContext = createContext(null);

/** Reads the cart items and the cart actions from CartProvider. */
export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }

  return context;
}
