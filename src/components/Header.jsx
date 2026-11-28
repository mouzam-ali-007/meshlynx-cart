import { Link } from 'react-router-dom';
import { useCart } from '../features/cart/CartContext.jsx';
import { selectItemCount } from '../features/cart/cartSelectors.js';
import SearchBar from './SearchBar.jsx';

export default function Header() {
  const count = selectItemCount(useCart());

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="logo" aria-label="meshlynxcart home">
          <span className="logo__name">meshlynxcart</span>
          <span className="logo__tag">
            Explore <em>Plus</em> ✦
          </span>
        </Link>

        <SearchBar />

        <Link to="/cart" className="header-cart" aria-label={`Cart, ${count} item${count === 1 ? '' : 's'}`}>
          <span className="header-cart__icon" aria-hidden="true">
            🛒
            {count > 0 && <span className="header-cart__badge">{count > 99 ? '99+' : count}</span>}
          </span>
          <span className="header-cart__label">Cart</span>
        </Link>
      </div>
    </header>
  );
}
