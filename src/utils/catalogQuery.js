// Pure, framework-free catalogue query logic. The URL is the single source of
// truth for listing state (search, filters, sort, page) — this module parses
// it and applies it. Unit-tested in tests/catalogQuery.test.js.

export const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'rating', label: 'Customer Rating' },
  { value: 'price-asc', label: 'Price — Low to High' },
  { value: 'price-desc', label: 'Price — High to Low' },
  { value: 'discount', label: 'Discount' },
];

const SORT_VALUES = new Set(SORT_OPTIONS.map((o) => o.value));

const toNumber = (value) => {
  if (value === null || value === undefined || value === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};

/** URLSearchParams -> normalised query object (invalid values are dropped). */
export function parseCatalogQuery(searchParams) {
  const sort = searchParams.get('sort');
  const page = Math.floor(toNumber(searchParams.get('page')) ?? 1);
  return {
    q: (searchParams.get('q') ?? '').trim(),
    category: searchParams.get('category') ?? '',
    minPrice: toNumber(searchParams.get('minPrice')),
    maxPrice: toNumber(searchParams.get('maxPrice')),
    minRating: toNumber(searchParams.get('minRating')),
    sort: SORT_VALUES.has(sort) ? sort : 'relevance',
    page: page >= 1 ? page : 1,
  };
}

const tokenize = (text) => text.toLowerCase().split(/\s+/).filter(Boolean);

/** Higher = better match. 0 = no match. Every token must match somewhere. */
export function searchScore(product, tokens) {
  if (!tokens.length) return 1;
  const title = product.title.toLowerCase();
  const brand = product.brand.toLowerCase();
  const category = product.category.toLowerCase().replace(/-/g, ' ');
  let score = 0;
  for (const t of tokens) {
    if (title.startsWith(t)) score += 4;
    else if (title.includes(t)) score += 3;
    else if (brand.includes(t)) score += 2;
    else if (category.includes(t)) score += 1;
    else return 0;
  }
  return score;
}

const discountOf = (p) => (p.mrp > p.price ? (p.mrp - p.price) / p.mrp : 0);

const COMPARATORS = {
  rating: (a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  discount: (a, b) => discountOf(b) - discountOf(a),
};

/** Filter + sort. Does not paginate (see paginate()). Never mutates input. */
export function applyCatalogQuery(products, query) {
  const { q = '', category = '', minPrice, maxPrice, minRating, sort = 'relevance' } = query;
  const tokens = tokenize(q);

  const scored = [];
  for (const product of products) {
    if (category && product.category !== category) continue;
    if (minPrice !== undefined && product.price < minPrice) continue;
    if (maxPrice !== undefined && product.price > maxPrice) continue;
    if (minRating !== undefined && product.rating < minRating) continue;
    const score = searchScore(product, tokens);
    if (score > 0) scored.push({ product, score });
  }

  const compare = COMPARATORS[sort];
  // Array.prototype.sort is stable, so ties keep catalogue order.
  scored.sort(compare ? (a, b) => compare(a.product, b.product) : (a, b) => b.score - a.score);
  return scored.map((s) => s.product);
}

export function paginate(items, page, pageSize) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page: current,
    totalPages,
    total: items.length,
    start: items.length ? start + 1 : 0,
    end: Math.min(start + pageSize, items.length),
  };
}
