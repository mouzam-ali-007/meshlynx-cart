import { discountPercent, formatPrice } from '../utils/format.js';

export default function PriceTag({ price, mrp, size = 'md' }) {
  const off = discountPercent(price, mrp);
  return (
    <div className={`price price--${size}`}>
      <span className="price__current">{formatPrice(price)}</span>
      {off > 0 && (
        <>
          <s className="price__mrp" aria-label={`MRP ${formatPrice(mrp)}`}>
            {formatPrice(mrp)}
          </s>
          <span className="price__off">{off}% off</span>
        </>
      )}
    </div>
  );
}
