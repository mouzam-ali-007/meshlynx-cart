// Centralised runtime configuration. Everything environment-specific lives here
// so the rest of the app never touches import.meta.env directly.
const env = import.meta.env ?? {};

/** "remote" uses the DummyJSON API (with local fallback); "mock" is fully offline. */
export const API_MODE = env.VITE_API_MODE === 'mock' ? 'mock' : 'remote';
export const API_BASE_URL = env.VITE_API_BASE_URL || 'https://dummyjson.com';
export const API_TIMEOUT_MS = 8000;

/** DummyJSON prices are in USD; we display INR like Flipkart. */
export const USD_TO_INR = 85;

export const PAGE_SIZE = 12;
export const CART_STORAGE_KEY = 'meshlynxcart:cart:v1';
