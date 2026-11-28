export const FREE_DELIVERY_THRESHOLD = 500;
export const DELIVERY_FEE = 40;

export const selectItemCount = (state) => state.items.reduce((sum, i) => sum + i.qty, 0);

export const selectQtyById = (state, id) => state.items.find((i) => i.id === String(id))?.qty ?? 0;

/** All money maths in one place so cart, checkout and order summary always agree. */
export function selectTotals(state) {
  let mrpTotal = 0;
  let priceTotal = 0;
  for (const i of state.items) {
    mrpTotal += i.mrp * i.qty;
    priceTotal += i.price * i.qty;
  }
  const deliveryFee = priceTotal === 0 || priceTotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  return {
    itemCount: selectItemCount(state),
    mrpTotal,
    discount: mrpTotal - priceTotal,
    priceTotal,
    deliveryFee,
    payable: priceTotal + deliveryFee,
  };
}
