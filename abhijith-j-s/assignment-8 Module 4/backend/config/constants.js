// Shared business rules. These mirror frontend/src/config.js so the order
// total calculated here matches the summary the shopper sees in the cart.

export const CATEGORIES = ["Electronics", "Clothing", "Footwear", "Books"];

export const ROLES = Object.freeze({ USER: "user", ADMIN: "admin" });

export const ORDER_STATUSES = ["pending", "shipped", "delivered"];

export const TAX_RATE = 0.08; // 8% estimated sales tax
export const FLAT_SHIPPING = 9.99; // flat-rate shipping
export const FREE_SHIPPING_THRESHOLD = 100; // free shipping when subtotal >= this
export const MAX_QUANTITY = 99; // per product, per order
export const MAX_ORDER_LINES = 50; // distinct products per order
