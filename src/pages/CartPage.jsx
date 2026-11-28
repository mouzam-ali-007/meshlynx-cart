import { Link, useNavigate } from 'react-router-dom';
import PriceSummary from '../components/PriceSummary.jsx';
import PriceTag from '../components/PriceTag.jsx';
import ProductImage from '../components/ProductImage.jsx';
import QuantityStepper from '../components/QuantityStepper.jsx';
import StatePanel from '../components/StatePanel.jsx';
import { useCart, useCartActions } from '../features/cart/CartContext.jsx';
import { maxQtyFor } from '../features/cart/cartReducer.js';
import { selectTotals } from '../features/cart/cartSelectors.js';

export default function CartPage() {
  const cart = useCart();
  const { setQty, removeItem } = useCartActions();
  const navigate = useNavigate();
  const totals = selectTotals(cart);

  if (cart.items.length === 0) {
    return (
      <StatePanel
        icon="🛒"
        title="Your cart is empty!"
        message="Add items to it now."
        action={
          <Link to="/" className="btn btn-primary">
            Shop now
          </Link>
        }
      />
    );
  }

  return (
    <div className="two-col">
      <section className="card cart" aria-labelledby="cart-heading">
        <h1 id="cart-heading" className="cart__heading">
          My Cart ({totals.itemCount})
        </h1>

        <ul className="cart__list">
          {cart.items.map((item) => (
            <li key={item.id} className="cart-item" data-testid="cart-item">
              <Link to={`/product/${item.id}`} className="cart-item__media">
                <ProductImage src={item.thumbnail} alt={item.title} category={item.category} />
              </Link>
              <div className="cart-item__body">
                <Link to={`/product/${item.id}`} className="cart-item__title">
                  {item.title}
                </Link>
                <p className="cart-item__brand">Seller: {item.brand}</p>
                <PriceTag price={item.price * item.qty} mrp={item.mrp * item.qty} />
                <div className="cart-item__controls">
                  <QuantityStepper
                    value={item.qty}
                    max={maxQtyFor(item)}
                    onChange={(qty) => setQty(item.id, qty)}
                    label={`Quantity for ${item.title}`}
                  />
                  <button type="button" className="link-btn link-btn--danger" onClick={() => removeItem(item.id)}>
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="cart__footer">
          <button type="button" className="btn btn-buy" onClick={() => navigate('/checkout')}>
            Place Order
          </button>
        </div>
      </section>

      <PriceSummary totals={totals} />
    </div>
  );
}
