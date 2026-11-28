import { Link, useLocation, useParams } from 'react-router-dom';
import PriceSummary from '../components/PriceSummary.jsx';
import { formatPrice } from '../utils/format.js';

export default function OrderSuccessPage() {
  const { orderId } = useParams();
  // Order details come via router state; on refresh only the id survives,
  // which a real app would use to re-fetch the order from the backend.
  const order = useLocation().state?.order;

  return (
    <div className="card order-success">
      <div className="order-success__icon" aria-hidden="true">
        ✅
      </div>
      <h1>Order placed successfully!</h1>
      <p>
        Order ID: <strong data-testid="order-id">{orderId}</strong>
      </p>

      {order && (
        <>
          <p>
            Delivering to <strong>{order.address.name}</strong>, {order.address.city}, {order.address.state} –{' '}
            {order.address.pincode}
          </p>
          <ul className="order-success__items">
            {order.items.map((i) => (
              <li key={i.id}>
                <span>
                  {i.title} × {i.qty}
                </span>
                <span>{formatPrice(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <PriceSummary totals={order.totals} />
        </>
      )}

      <Link to="/" className="btn btn-primary">
        Continue shopping
      </Link>
    </div>
  );
}
