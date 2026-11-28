import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MOCK_PRODUCTS } from '../src/api/mockData.js';
import { normalizeRemoteProduct } from '../src/api/products.js';
import { applyCatalogQuery, paginate, parseCatalogQuery } from '../src/utils/catalogQuery.js';
import { discountPercent, formatCategory, formatPrice } from '../src/utils/format.js';
import { validateAddress } from '../src/utils/validation.js';

const ids = (list) => list.map((p) => p.id);

describe('parseCatalogQuery', () => {
  it('parses valid params and drops invalid ones', () => {
    const q = parseCatalogQuery(
      new URLSearchParams('q= phone &category=laptops&minPrice=100&maxPrice=abc&minRating=4&sort=bogus&page=-3'),
    );
    assert.deepEqual(q, {
      q: 'phone',
      category: 'laptops',
      minPrice: 100,
      maxPrice: undefined,
      minRating: 4,
      sort: 'relevance',
      page: 1,
    });
  });
});

describe('applyCatalogQuery', () => {
  it('returns everything for an empty query, in catalogue order', () => {
    assert.deepEqual(ids(applyCatalogQuery(MOCK_PRODUCTS, {})), ids(MOCK_PRODUCTS));
  });

  it('requires every search token to match (title, brand or category)', () => {
    const r = applyCatalogQuery(MOCK_PRODUCTS, { q: 'shirt slim' });
    assert.deepEqual(ids(r), ['1006']);
    assert.equal(applyCatalogQuery(MOCK_PRODUCTS, { q: 'zzzz' }).length, 0);
  });

  it('matches by brand and category', () => {
    assert.ok(applyCatalogQuery(MOCK_PRODUCTS, { q: 'homenest' }).every((p) => p.brand === 'HomeNest'));
    assert.ok(applyCatalogQuery(MOCK_PRODUCTS, { q: 'home appliances' }).length >= 2);
  });

  it('filters by category, price range and rating together', () => {
    const r = applyCatalogQuery(MOCK_PRODUCTS, {
      category: 'smartphones',
      minPrice: 10000,
      maxPrice: 20000,
      minRating: 4.2,
    });
    assert.deepEqual(ids(r), ['1001']);
  });

  it('sorts by price both ways and does not mutate input', () => {
    const before = ids(MOCK_PRODUCTS);
    const asc = applyCatalogQuery(MOCK_PRODUCTS, { sort: 'price-asc' });
    const desc = applyCatalogQuery(MOCK_PRODUCTS, { sort: 'price-desc' });
    for (let i = 1; i < asc.length; i++) assert.ok(asc[i - 1].price <= asc[i].price);
    for (let i = 1; i < desc.length; i++) assert.ok(desc[i - 1].price >= desc[i].price);
    assert.deepEqual(ids(MOCK_PRODUCTS), before);
  });

  it('ranks title-prefix matches above brand matches for relevance', () => {
    const r = applyCatalogQuery(MOCK_PRODUCTS, { q: 'nova' });
    assert.equal(r[0].id, '1001');
  });
});

describe('paginate', () => {
  const items = Array.from({ length: 25 }, (_, i) => i);
  it('slices pages and reports a range', () => {
    const p = paginate(items, 3, 10);
    assert.deepEqual(p.items, [20, 21, 22, 23, 24]);
    assert.equal(p.totalPages, 3);
    assert.equal(p.start, 21);
    assert.equal(p.end, 25);
  });
  it('clamps out-of-range pages', () => {
    assert.equal(paginate(items, 99, 10).page, 3);
    assert.equal(paginate([], 5, 10).page, 1);
    assert.equal(paginate([], 1, 10).start, 0);
  });
});

describe('normalizeRemoteProduct', () => {
  it('maps the DummyJSON shape to the domain model with INR prices', () => {
    const p = normalizeRemoteProduct({
      id: 7,
      title: 'Thing',
      category: 'beauty',
      price: 10,
      discountPercentage: 50,
      rating: 4.567,
      stock: 3,
      thumbnail: 't.png',
      images: ['a.png'],
      reviews: [{}, {}],
    });
    assert.equal(p.id, '7');
    assert.equal(p.brand, 'Generic');
    assert.equal(p.price, 850);
    assert.equal(p.mrp, 1700);
    assert.equal(p.rating, 4.6);
    assert.equal(p.ratingCount, 2);
    assert.deepEqual(p.images, ['a.png']);
  });
});

describe('format helpers', () => {
  it('formats INR with Indian grouping', () => {
    assert.equal(formatPrice(123456), '₹1,23,456');
  });
  it('computes discount and category labels', () => {
    assert.equal(discountPercent(75, 100), 25);
    assert.equal(discountPercent(100, 100), 0);
    assert.equal(formatCategory('home-appliances'), 'Home Appliances');
  });
});

describe('validateAddress', () => {
  const valid = {
    name: 'Asha Rao',
    phone: '9876543210',
    pincode: '560001',
    address: '12, MG Road, Ashok Nagar',
    city: 'Bengaluru',
    state: 'Karnataka',
  };
  it('accepts a valid address', () => {
    assert.deepEqual(validateAddress(valid), {});
  });
  it('flags each invalid field', () => {
    const e = validateAddress({ ...valid, phone: '1234567890', pincode: '012345', state: 'Narnia', name: ' ' });
    assert.deepEqual(Object.keys(e).sort(), ['name', 'phone', 'pincode', 'state']);
  });
});
