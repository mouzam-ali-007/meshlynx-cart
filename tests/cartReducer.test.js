import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  CartActions,
  cartReducer,
  initialCartState,
  MAX_QTY_PER_ITEM,
  sanitizeCart,
} from '../src/features/cart/cartReducer.js';
import { DELIVERY_FEE, selectItemCount, selectTotals } from '../src/features/cart/cartSelectors.js';

const product = (overrides = {}) => ({
  id: '1',
  title: 'Phone',
  brand: 'Nova',
  category: 'smartphones',
  price: 100,
  mrp: 150,
  stock: 5,
  thumbnail: null,
  ...overrides,
});

const add = (state, p, qty) => cartReducer(state, { type: CartActions.ADD, product: p, qty });

describe('cartReducer', () => {
  it('adds a new item with qty 1', () => {
    const s = add(initialCartState, product());
    assert.equal(s.items.length, 1);
    assert.equal(s.items[0].qty, 1);
    assert.equal(s.items[0].id, '1');
  });

  it('increments qty when the same product is added again', () => {
    let s = add(initialCartState, product());
    s = add(s, product());
    assert.equal(s.items.length, 1);
    assert.equal(s.items[0].qty, 2);
  });

  it('never exceeds stock', () => {
    let s = add(initialCartState, product({ stock: 2 }));
    s = add(s, product({ stock: 2 }), 5);
    assert.equal(s.items[0].qty, 2);
  });

  it(`never exceeds the per-item cap of ${MAX_QTY_PER_ITEM}`, () => {
    const s = add(initialCartState, product({ stock: 999 }), 50);
    assert.equal(s.items[0].qty, MAX_QTY_PER_ITEM);
  });

  it('ignores out-of-stock products', () => {
    const s = add(initialCartState, product({ stock: 0 }));
    assert.equal(s, initialCartState);
  });

  it('returns the same reference when nothing changes (avoids needless re-renders)', () => {
    const s = add(initialCartState, product({ stock: 1 }));
    assert.equal(add(s, product({ stock: 1 })), s);
    assert.equal(cartReducer(s, { type: CartActions.REMOVE, id: 'nope' }), s);
    assert.equal(cartReducer(s, { type: CartActions.SET_QTY, id: '1', qty: 1 }), s);
  });

  it('SET_QTY clamps to stock and removes at 0', () => {
    let s = add(initialCartState, product({ stock: 3 }));
    s = cartReducer(s, { type: CartActions.SET_QTY, id: '1', qty: 9 });
    assert.equal(s.items[0].qty, 3);
    s = cartReducer(s, { type: CartActions.SET_QTY, id: '1', qty: 0 });
    assert.equal(s.items.length, 0);
  });

  it('REMOVE and CLEAR', () => {
    let s = add(add(initialCartState, product()), product({ id: '2' }));
    s = cartReducer(s, { type: CartActions.REMOVE, id: '1' });
    assert.deepEqual(s.items.map((i) => i.id), ['2']);
    s = cartReducer(s, { type: CartActions.CLEAR });
    assert.equal(s.items.length, 0);
  });

  it('does not mutate the previous state', () => {
    const s1 = add(initialCartState, product());
    const snapshot = structuredClone(s1);
    add(s1, product());
    assert.deepEqual(s1, snapshot);
  });
});

describe('sanitizeCart', () => {
  it('drops malformed items and clamps quantities', () => {
    const s = sanitizeCart({
      items: [
        { id: '1', title: 'ok', price: 10, mrp: 10, stock: 2, qty: 7 },
        { id: 2, title: 'bad id', price: 10, mrp: 10, qty: 1 },
        { id: '3', title: 'bad qty', price: 10, mrp: 10, qty: -1 },
        null,
      ],
    });
    assert.equal(s.items.length, 1);
    assert.equal(s.items[0].qty, 2);
  });

  it('falls back to an empty cart on garbage', () => {
    assert.deepEqual(sanitizeCart('junk'), initialCartState);
    assert.deepEqual(sanitizeCart(null), initialCartState);
  });
});

describe('cart selectors', () => {
  it('computes totals, discount and free delivery threshold', () => {
    let s = add(initialCartState, product({ price: 300, mrp: 400 }), 2); // 600 >= 500 -> free
    let t = selectTotals(s);
    assert.deepEqual(t, { itemCount: 2, mrpTotal: 800, discount: 200, priceTotal: 600, deliveryFee: 0, payable: 600 });

    s = cartReducer(s, { type: CartActions.SET_QTY, id: '1', qty: 1 }); // 300 < 500 -> fee
    t = selectTotals(s);
    assert.equal(t.deliveryFee, DELIVERY_FEE);
    assert.equal(t.payable, 300 + DELIVERY_FEE);
    assert.equal(selectItemCount(s), 1);
  });

  it('empty cart has zero payable and no delivery fee', () => {
    assert.equal(selectTotals(initialCartState).payable, 0);
  });
});
