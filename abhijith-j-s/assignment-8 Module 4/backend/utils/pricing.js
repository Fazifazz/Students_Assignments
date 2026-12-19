import { FLAT_SHIPPING, FREE_SHIPPING_THRESHOLD, TAX_RATE } from "../config/constants.js";

const toCents = (amount) => Math.round(amount * 100);
const fromCents = (cents) => cents / 100;

/**
 * Calculate order totals on the server from trusted (database) prices.
 * Works in whole cents to avoid floating-point drift.
 *
 * @param {{ price: number, quantity: number }[]} items
 */
export function calculateOrderTotals(items) {
  const subtotalCents = items.reduce((sum, item) => sum + toCents(item.price) * item.quantity, 0);
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  const shippingCents =
    subtotalCents === 0 || subtotalCents >= toCents(FREE_SHIPPING_THRESHOLD) ? 0 : toCents(FLAT_SHIPPING);

  return {
    subtotal: fromCents(subtotalCents),
    tax: fromCents(taxCents),
    shipping: fromCents(shippingCents),
    totalAmount: fromCents(subtotalCents + taxCents + shippingCents),
  };
}
