# meshlynxcart — a mini Flipkart in React

A small but production-shaped e-commerce storefront: product listing with search, filters,
sorting and pagination; product detail pages; a persistent cart; and a validated checkout.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (Node's built-in runner, no extra deps)
npm run build      # production build -> dist/
npm run preview    # serve the production build
```

Requires Node 18.18+.

## Features

| Area | What's there |
|---|---|
| **Listing** | Category chips + sidebar filters (category, price bucket, rating), 5 sort modes, pagination, skeleton loading, empty state |
| **Search** | Header search with debounced type-ahead suggestions (keyboard: ↑ ↓ Enter Esc), multi-token relevance ranking |
| **Product page** | Image gallery, price/MRP/discount, stock status, Add to Cart → Go to Cart, Buy Now, similar products, 404 state |
| **Cart** | Quantity stepper (capped by stock and 10/item), remove, price breakdown, free delivery over ₹500, persists in localStorage, syncs across tabs |
| **Checkout** | Address form with inline validation (Indian mobile/pincode/state), payment choice, double-submit guard, order confirmation |
| **Quality** | Lazy-loaded routes, error boundary, accessible markup (ARIA combobox, labels, focus management), responsive down to 360px |

## Architecture

```
src/
├── api/                 # Data access — the only place that knows about HTTP
│   ├── client.js        #   fetch wrapper: timeout, errors -> ApiError
│   ├── products.js      #   catalogue repository (DummyJSON -> domain model, cached, offline fallback)
│   ├── orders.js        #   mock order service (swap for your backend)
│   └── mockData.js      #   local seed catalogue
├── features/cart/
│   ├── cartReducer.js   # pure state machine (unit-tested)
│   ├── cartSelectors.js # all money maths in one place (unit-tested)
│   └── CartContext.jsx  # provider: persistence, cross-tab sync, split state/actions contexts
├── hooks/               # useAsync (race-safe), useCatalogParams (URL state), useDebouncedValue
├── utils/               # pure helpers: catalogQuery, format, validation (unit-tested)
├── components/          # presentational building blocks
├── pages/               # route-level screens (code-split)
└── styles/global.css    # design tokens + component styles
```

### Key decisions

- **The URL is the source of truth for listing state.** Search, filters, sort and page live in query
  params (`/?q=phone&category=smartphones&sort=price-asc`), so results are shareable and bookmarkable,
  and the back button works without extra code.
- **Business logic is pure and framework-free.** Cart rules, totals, search/filter/sort and form
  validation are plain functions with unit tests. Components stay thin.
- **No state library.** `useReducer` + Context is enough at this size. State and actions use separate
  contexts, so components that only dispatch don't re-render on cart changes. If the app grows,
  the reducer can move into Redux Toolkit or Zustand without changes.
- **The API layer is an anti-corruption boundary.** Remote data is normalised into one domain shape
  (string ids, INR prices). Components never see the raw API. If DummyJSON is unreachable, the app
  falls back to local data instead of breaking.
- **Persisted data is never trusted.** Cart data from localStorage or another tab is checked
  (`sanitizeCart`) before use.

## Configuration

Copy `.env.example` to `.env.local`:

| Variable | Default | Meaning |
|---|---|---|
| `VITE_API_MODE` | `remote` | `remote` = DummyJSON (with local fallback); `mock` = fully offline |
| `VITE_API_BASE_URL` | `https://dummyjson.com` | Catalogue API base URL |

Prices from DummyJSON are in USD and converted to INR with a fixed rate (`USD_TO_INR` in `src/config.js`).

## Possible next steps

- Real auth + server-side cart; replace `api/orders.js` with a real endpoint
- Server-side search/pagination once the catalogue outgrows a single fetch
- Wishlist, product reviews, address book
- Component tests (Vitest + Testing Library) and Playwright E2E in CI
- TypeScript migration (the domain model in `normalizeRemoteProduct` is the natural starting point)
