import { API_BASE_URL, API_MODE, USD_TO_INR } from '../config.js';
import { ApiError, fetchJson } from './client.js';
import { MOCK_PRODUCTS } from './mockData.js';

/**
 * Product repository.
 *
 * The catalogue is small, so it's fetched once and memoised; all
 * search / filter / sort happens client-side (see utils/catalogQuery.js).
 * For a large catalogue you'd swap these functions for server-side queries
 * without touching any component.
 */

/** Map a DummyJSON product onto our domain model (INR prices, string ids). */
export function normalizeRemoteProduct(p) {
  const price = Math.round(Number(p.price) * USD_TO_INR);
  const discount = Number(p.discountPercentage) || 0;
  const mrp = discount > 0 && discount < 100 ? Math.round(price / (1 - discount / 100)) : price;
  const images = Array.isArray(p.images) && p.images.length ? p.images : p.thumbnail ? [p.thumbnail] : [];

  return {
    id: String(p.id),
    title: p.title,
    brand: p.brand || 'Generic',
    category: p.category,
    description: p.description || '',
    price,
    mrp,
    rating: Math.round((Number(p.rating) || 0) * 10) / 10,
    ratingCount: Array.isArray(p.reviews) ? p.reviews.length : 0,
    stock: Number.isFinite(p.stock) ? p.stock : 0,
    thumbnail: p.thumbnail || images[0] || null,
    images,
  };
}

async function loadCatalog() {
  if (API_MODE === 'mock') return MOCK_PRODUCTS;
  try {
    const data = await fetchJson(`${API_BASE_URL}/products?limit=0`);
    if (!Array.isArray(data?.products)) throw new ApiError('Malformed catalogue response');
    return data.products.map(normalizeRemoteProduct);
  } catch (err) {
    // Degrade gracefully: the storefront stays usable offline / if the API is down.
    console.warn('[api] Remote catalogue unavailable, using local data.', err);
    return MOCK_PRODUCTS;
  }
}

let catalogPromise = null;

function getCatalog() {
  if (!catalogPromise) {
    catalogPromise = loadCatalog().catch((err) => {
      catalogPromise = null; // don't cache failures
      throw err;
    });
  }
  return catalogPromise;
}

export async function getProducts() {
  return getCatalog();
}

export async function getProductById(id) {
  const products = await getCatalog();
  const product = products.find((p) => p.id === String(id));
  if (!product) throw new ApiError('Product not found', 404);
  return product;
}

export async function getCategories() {
  const products = await getCatalog();
  return [...new Set(products.map((p) => p.category))].sort();
}

/** Same-category products, best rated first. */
export async function getRelatedProducts(product, limit = 6) {
  const products = await getCatalog();
  return products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit);
}
