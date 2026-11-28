import { formatPrice } from '../utils/format.js';

/** "PRICE DETAILS" box shared by Cart, Checkout and Order success. */
export default function PriceSummary({ totals, children }) {
  const { itemCount, mrpTotal, discount, deliveryFee, payable } = totals;
  return (
    <section className="card price-summary" aria-labelledby="price-summary-heading">
      <h2 id="price-summary-heading" className="price-summary__heading">
        Price Details
      </h2>
      <dl className="price-summary__rows">
        <div>
          <dt>
            Price ({itemCount} item{itemCount === 1 ? '' : 's'})
          </dt>
          <dd>{formatPrice(mrpTotal)}</dd>
        </div>
        <div>
          <dt>Discount</dt>
          <dd className="text-success">− {formatPrice(discount)}</dd>
        </div>
        <div>
          <dt>Delivery Charges</dt>
          <dd className={deliveryFee ? undefined : 'text-success'}>{deliveryFee ? formatPrice(deliveryFee) : 'Free'}</dd>
        </div>
        <div className="price-summary__total">
          <dt>Total Amount</dt>
          <dd data-testid="total-amount">{formatPrice(payable)}</dd>
        </div>
      </dl>
      {discount > 0 && <p className="price-summary__saving">You will save {formatPrice(discount)} on this order</p>}
      {children}
    </section>
  );
}
