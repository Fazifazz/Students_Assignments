import api from "./api.js";

/**
 * POST /api/orders
 * Only product ids and quantities are sent. The server looks up current
 * prices and calculates the total itself.
 *
 * @param {{ product: { id: string }, quantity: number }[]} cartItems
 */
export async function createOrder(cartItems) {
  const items = cartItems.map(({ product, quantity }) => ({ productId: product.id, quantity }));
  const { data } = await api.post("/api/orders", { items });
  return data.order;
}

/** GET /api/orders/my -> the signed-in user's orders, newest first */
export async function fetchMyOrders(signal) {
  const { data } = await api.get("/api/orders/my", { signal });
  return Array.isArray(data?.orders) ? data.orders : [];
}
