// Pure cart state machine — no React, no storage, no side effects.
// Unit-tested in tests/cartReducer.test.js.

export const MAX_QTY_PER_ITEM = 10;

export const initialCartState = { items: [] };

export const CartActions = {
  ADD: 'cart/add',
  REMOVE: 'cart/remove',
  SET_QTY: 'cart/setQty',
  CLEAR: 'cart/clear',
  HYDRATE: 'cart/hydrate',
};

/** Highest quantity allowed for an item, respecting stock and the per-item cap. */
export const maxQtyFor = (item) => Math.max(0, Math.min(MAX_QTY_PER_ITEM, item.stock ?? MAX_QTY_PER_ITEM));

/** Snapshot only what the cart needs; keeps storage small and decoupled from the catalogue. */
export const toCartItem = (product, qty = 1) => ({
  id: String(product.id),
  title: product.title,
  brand: product.brand,
  category: product.category,
  price: product.price,
  mrp: product.mrp,
  thumbnail: product.thumbnail ?? null,
  stock: product.stock,
  qty,
});

const isValidItem = (i) =>
  i && typeof i.id === 'string' && typeof i.title === 'string' &&
  Number.isFinite(i.price) && Number.isFinite(i.mrp) && Number.isInteger(i.qty) && i.qty > 0;

/** Defensive parse of anything coming from storage / another tab. */
export function sanitizeCart(raw) {
  if (!raw || !Array.isArray(raw.items)) return initialCartState;
  const items = raw.items
    .filter(isValidItem)
    .map((i) => ({ ...i, qty: Math.min(i.qty, maxQtyFor(i)) }))
    .filter((i) => i.qty > 0);
  return { items };
}

export function cartReducer(state, action) {
  switch (action.type) {
    case CartActions.ADD: {
      const { product, qty = 1 } = action;
      if (!product || product.stock === 0) return state;
      const existing = state.items.find((i) => i.id === String(product.id));
      if (existing) {
        const nextQty = Math.min(existing.qty + qty, maxQtyFor(existing));
        if (nextQty === existing.qty) return state;
        return { items: state.items.map((i) => (i === existing ? { ...i, qty: nextQty } : i)) };
      }
      const item = toCartItem(product);
      item.qty = Math.min(Math.max(1, qty), maxQtyFor(item));
      return { items: [...state.items, item] };
    }

    case CartActions.SET_QTY: {
      const { id, qty } = action;
      if (qty <= 0) return cartReducer(state, { type: CartActions.REMOVE, id });
      let changed = false;
      const items = state.items.map((i) => {
        if (i.id !== id) return i;
        const clamped = Math.min(Math.floor(qty), maxQtyFor(i));
        if (clamped === i.qty) return i;
        changed = true;
        return { ...i, qty: clamped };
      });
      return changed ? { items } : state;
    }

    case CartActions.REMOVE: {
      const items = state.items.filter((i) => i.id !== action.id);
      return items.length === state.items.length ? state : { items };
    }

    case CartActions.CLEAR:
      return state.items.length ? initialCartState : state;

    case CartActions.HYDRATE:
      return sanitizeCart(action.state);

    default:
      return state;
  }
}
