import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getProductById, getRelatedProducts } from '../api/products.js';
import PriceTag from '../components/PriceTag.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ProductImage from '../components/ProductImage.jsx';
import RatingBadge from '../components/RatingBadge.jsx';
import Spinner from '../components/Spinner.jsx';
import StatePanel from '../components/StatePanel.jsx';
import { useCart, useCartActions } from '../features/cart/CartContext.jsx';
import { selectQtyById } from '../features/cart/cartSelectors.js';
import { useAsync } from '../hooks/useAsync.js';
import { formatCategory } from '../utils/format.js';

export default function ProductPage() {
  const { id } = useParams();
  const { status, data: product, error, retry } = useAsync(() => getProductById(id), [id]);

  if (status === 'pending') return <Spinner label="Loading product" />;

  if (status === 'error') {
    const notFound = error?.status === 404;
    return (
      <StatePanel
        role="alert"
        icon={notFound ? '🔍' : '⚠️'}
        title={notFound ? 'Product not found' : "Couldn't load this product"}
        message={notFound ? 'It may have been removed or the link is incorrect.' : error?.message}
        action={
          notFound ? (
            <Link to="/" className="btn btn-primary">
              Continue shopping
            </Link>
          ) : (
            <button type="button" className="btn btn-primary" onClick={retry}>
              Retry
            </button>
          )
        }
      />
    );
  }

  // key: reset gallery selection etc. when navigating product -> related product
  return <ProductDetails key={product.id} product={product} />;
}

function ProductDetails({ product }) {
  const navigate = useNavigate();
  const { addItem } = useCartActions();
  const inCart = selectQtyById(useCart(), product.id) > 0;
  const [activeImage, setActiveImage] = useState(0);
  const related = useAsync(() => getRelatedProducts(product), [product.id]);

  const outOfStock = product.stock === 0;
  const lowStock = !outOfStock && product.stock <= 5;
  const images = product.images.length ? product.images : [null];

  const handleAddToCart = () => {
    if (inCart) navigate('/cart');
    else addItem(product);
  };

  const handleBuyNow = () => {
    if (!inCart) addItem(product);
    navigate('/checkout');
  };

  return (
    <>
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">›</span>
        <Link to={`/?category=${encodeURIComponent(product.category)}`}>{formatCategory(product.category)}</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{product.title}</span>
      </nav>

      <article className="pdp card">
        <div className="pdp__gallery">
          {images.length > 1 && (
            <div className="pdp__thumbs" role="tablist" aria-label="Product images">
              {images.map((src, i) => (
                <button
                  key={src ?? i}
                  type="button"
                  role="tab"
                  aria-selected={i === activeImage}
                  className={`pdp__thumb${i === activeImage ? ' is-active' : ''}`}
                  onClick={() => setActiveImage(i)}
                  onMouseEnter={() => setActiveImage(i)}
                >
                  <ProductImage src={src} alt={`${product.title} — view ${i + 1}`} category={product.category} />
                </button>
              ))}
            </div>
          )}
          <div className="pdp__main-image">
            <ProductImage
              key={images[activeImage] ?? 'placeholder'}
              src={images[activeImage]}
              alt={product.title}
              category={product.category}
            />
          </div>
          <div className="pdp__actions">
            <button
              type="button"
              className="btn btn-cart"
              onClick={handleAddToCart}
              disabled={outOfStock}
              data-testid="add-to-cart"
            >
              🛒 {inCart ? 'Go to Cart' : 'Add to Cart'}
            </button>
            <button type="button" className="btn btn-buy" onClick={handleBuyNow} disabled={outOfStock}>
              ⚡ Buy Now
            </button>
          </div>
        </div>

        <div className="pdp__info">
          <p className="pdp__brand">{product.brand}</p>
          <h1 className="pdp__title">{product.title}</h1>
          <RatingBadge rating={product.rating} count={product.ratingCount} />
          <PriceTag price={product.price} mrp={product.mrp} size="lg" />
          <p className="pdp__tax-note">Inclusive of all taxes</p>

          <p className={`pdp__stock${outOfStock ? ' is-out' : lowStock ? ' is-low' : ''}`}>
            {outOfStock ? 'Currently out of stock' : lowStock ? `Hurry, only ${product.stock} left!` : 'In stock'}
          </p>

          <section className="pdp__section">
            <h2>Description</h2>
            <p>{product.description}</p>
          </section>

          <section className="pdp__section">
            <h2>Highlights</h2>
            <ul>
              <li>Brand: {product.brand}</li>
              <li>Category: {formatCategory(product.category)}</li>
              <li>{product.stock > 0 ? `${product.stock} units available` : 'Out of stock'}</li>
              <li>Cash on Delivery available</li>
            </ul>
          </section>
        </div>
      </article>

      {related.status === 'success' && related.data.length > 0 && (
        <section className="card related" aria-labelledby="related-heading">
          <h2 id="related-heading">Similar Products</h2>
          <div className="related__row">
            {related.data.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
