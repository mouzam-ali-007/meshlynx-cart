import { ApiError, delay } from './client.js';

/**
 * Mock order service. Replace the body with a POST to your backend —
 * the call site (CheckoutPage) only depends on the returned shape.
 */
export async function placeOrder({ items, totals, address, paymentMethod }) {
  await delay(700); // simulate network latency so loading states are exercised
  if (!items?.length) throw new ApiError('Cannot place an empty order', 400);

  return {
    id: `OD${Date.now()}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
    placedAt: new Date().toISOString(),
    items,
    totals,
    address,
    paymentMethod,
  };
}
