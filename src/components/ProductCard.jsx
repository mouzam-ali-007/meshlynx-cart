import { memo } from 'react';
import { Link } from 'react-router-dom';
import PriceTag from './PriceTag.jsx';
import ProductImage from './ProductImage.jsx';
import RatingBadge from './RatingBadge.jsx';

function ProductCard({ product }) {
  const outOfStock = product.stock === 0;
  return (
    <Link to={`/product/${product.id}`} className="product-card" data-testid="product-card">
      <div className="product-card__media">
        <ProductImage src={product.thumbnail} alt={product.title} category={product.category} />
        {outOfStock && <span className="product-card__flag">Out of stock</span>}
      </div>
      <div className="product-card__body">
        <h3 className="product-card__title" title={product.title}>
          {product.title}
        </h3>
        <p className="product-card__brand">{product.brand}</p>
        <RatingBadge rating={product.rating} count={product.ratingCount} />
        <PriceTag price={product.price} mrp={product.mrp} />
      </div>
    </Link>
  );
}

// Cards re-render only when their product changes, not on every filter keystroke.
export default memo(ProductCard);
