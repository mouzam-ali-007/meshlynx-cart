import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { CART_STORAGE_KEY } from '../../config.js';
import { CartActions, cartReducer, initialCartState, sanitizeCart } from './cartReducer.js';

// State and actions live in separate contexts: components that only dispatch
// (e.g. "Add to cart" buttons) don't re-render when the cart changes.
const CartStateContext = createContext(null);
const CartActionsContext = createContext(null);

function readStoredCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    return raw ? sanitizeCart(JSON.parse(raw)) : initialCartState;
  } catch {
    return initialCartState; // storage disabled or corrupt JSON — start fresh
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, readStoredCart);

  // Persist on every change.
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* quota exceeded / private mode — cart still works in memory */
    }
  }, [state]);

  // Keep multiple open tabs in sync.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== CART_STORAGE_KEY) return;
      try {
        dispatch({ type: CartActions.HYDRATE, state: e.newValue ? JSON.parse(e.newValue) : initialCartState });
      } catch {
        /* ignore malformed writes from other tabs */
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const actions = useMemo(
    () => ({
      addItem: (product, qty = 1) => dispatch({ type: CartActions.ADD, product, qty }),
      setQty: (id, qty) => dispatch({ type: CartActions.SET_QTY, id, qty }),
      removeItem: (id) => dispatch({ type: CartActions.REMOVE, id }),
      clear: () => dispatch({ type: CartActions.CLEAR }),
    }),
    [],
  );

  return (
    <CartActionsContext.Provider value={actions}>
      <CartStateContext.Provider value={state}>{children}</CartStateContext.Provider>
    </CartActionsContext.Provider>
  );
}

function useRequiredContext(ctx, name) {
  const value = useContext(ctx);
  if (value === null) throw new Error(`${name} must be used inside <CartProvider>`);
  return value;
}

export const useCart = () => useRequiredContext(CartStateContext, 'useCart');
export const useCartActions = () => useRequiredContext(CartActionsContext, 'useCartActions');
