import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { placeOrder } from '../api/orders.js';
import PriceSummary from '../components/PriceSummary.jsx';
import { useCart, useCartActions } from '../features/cart/CartContext.jsx';
import { selectTotals } from '../features/cart/cartSelectors.js';
import { formatPrice } from '../utils/format.js';
import { INDIAN_STATES, validateAddress } from '../utils/validation.js';

const EMPTY_ADDRESS = { name: '', phone: '', pincode: '', address: '', city: '', state: '' };

const PAYMENT_METHODS = [
  { value: 'cod', label: 'Cash on Delivery' },
  { value: 'upi', label: 'UPI (demo — no real payment)' },
];

export default function CheckoutPage() {
  const cart = useCart();
  const { clear } = useCartActions();
  const navigate = useNavigate();
  const totals = selectTotals(cart);

  const [values, setValues] = useState(EMPTY_ADDRESS);
  const [touched, setTouched] = useState({});
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const errors = validateAddress(values);
  // Only show an error once the user has interacted with that field (or tried to submit).
  const fieldError = (name) => (touched[name] ? errors[name] : undefined);

  if (cart.items.length === 0 && !submitting) return <Navigate to="/cart" replace />;

  const onChange = (e) => {
    const { name, value } = e.target;
    // Digits only for numeric fields; also caps length so users can't overtype.
    const cleaned =
      name === 'phone' ? value.replace(/\D/g, '').slice(0, 10) : name === 'pincode' ? value.replace(/\D/g, '').slice(0, 6) : value;
    setValues((v) => ({ ...v, [name]: cleaned }));
  };

  const onBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return; // guard against double submit
    if (Object.keys(errors).length) {
      setTouched(Object.fromEntries(Object.keys(EMPTY_ADDRESS).map((k) => [k, true])));
      const firstInvalid = Object.keys(EMPTY_ADDRESS).find((k) => errors[k]);
      document.getElementById(`field-${firstInvalid}`)?.focus();
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const order = await placeOrder({ items: cart.items, totals, address: values, paymentMethod });
      navigate(`/order/${order.id}`, { replace: true, state: { order } });
      clear();
    } catch (err) {
      setSubmitError(err.message || 'Could not place your order. Please try again.');
      setSubmitting(false);
    }
  };

  const field = (name, label, props = {}) => (
    <div className={`field${props.wide ? ' field--wide' : ''}`}>
      <label htmlFor={`field-${name}`}>{label}</label>
      {props.as === 'textarea' ? (
        <textarea
          id={`field-${name}`}
          name={name}
          rows={3}
          value={values[name]}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={Boolean(fieldError(name))}
          aria-describedby={fieldError(name) ? `err-${name}` : undefined}
        />
      ) : (
        <input
          id={`field-${name}`}
          name={name}
          value={values[name]}
          onChange={onChange}
          onBlur={onBlur}
          inputMode={props.inputMode}
          autoComplete={props.autoComplete}
          aria-invalid={Boolean(fieldError(name))}
          aria-describedby={fieldError(name) ? `err-${name}` : undefined}
        />
      )}
      {fieldError(name) && (
        <p id={`err-${name}`} className="field__error">
          {fieldError(name)}
        </p>
      )}
    </div>
  );

  return (
    <div className="two-col">
      <form className="card checkout" onSubmit={onSubmit} noValidate>
        <h1 className="checkout__heading">
          <span className="step-badge">1</span> Delivery Address
        </h1>

        <div className="checkout__grid">
          {field('name', 'Full name', { autoComplete: 'name' })}
          {field('phone', '10-digit mobile number', { inputMode: 'numeric', autoComplete: 'tel-national' })}
          {field('pincode', 'Pincode', { inputMode: 'numeric', autoComplete: 'postal-code' })}
          {field('city', 'City / District / Town', { autoComplete: 'address-level2' })}
          {field('address', 'Address (house no., building, street, area)', { as: 'textarea', wide: true })}
          <div className="field">
            <label htmlFor="field-state">State</label>
            <select
              id="field-state"
              name="state"
              value={values.state}
              onChange={onChange}
              onBlur={onBlur}
              aria-invalid={Boolean(fieldError('state'))}
              aria-describedby={fieldError('state') ? 'err-state' : undefined}
            >
              <option value="">— Select state —</option>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {fieldError('state') && (
              <p id="err-state" className="field__error">
                {fieldError('state')}
              </p>
            )}
          </div>
        </div>

        <h2 className="checkout__heading">
          <span className="step-badge">2</span> Payment Options
        </h2>
        <fieldset className="checkout__payment">
          <legend className="sr-only">Payment method</legend>
          {PAYMENT_METHODS.map((m) => (
            <label key={m.value} className="filters__option">
              <input
                type="radio"
                name="payment"
                value={m.value}
                checked={paymentMethod === m.value}
                onChange={() => setPaymentMethod(m.value)}
              />
              {m.label}
            </label>
          ))}
        </fieldset>

        {submitError && (
          <p className="form-error" role="alert">
            {submitError}
          </p>
        )}

        <button type="submit" className="btn btn-buy checkout__submit" disabled={submitting}>
          {submitting ? 'Placing order…' : `Confirm Order · ${formatPrice(totals.payable)}`}
        </button>
      </form>

      <PriceSummary totals={totals} />
    </div>
  );
}
