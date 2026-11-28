import { useState } from 'react';

const CATEGORY_ICONS = {
  smartphones: '📱', 'mobile-accessories': '🎧', laptops: '💻', tablets: '📲',
  'mens-shirts': '👕', 'mens-shoes': '👞', 'mens-watches': '⌚', 'womens-dresses': '👗',
  'womens-shoes': '👠', 'womens-bags': '👜', 'womens-jewellery': '💍', 'womens-watches': '⌚',
  tops: '👚', sunglasses: '🕶️', furniture: '🛋️', 'home-decoration': '🖼️', 'kitchen-accessories': '🍳',
  'home-appliances': '🔌', beauty: '💄', 'skin-care': '🧴', fragrances: '🌸', groceries: '🛒',
  'sports-accessories': '🏏', motorcycle: '🏍️', vehicle: '🚗',
};

/** Product image with lazy loading and a graceful placeholder for missing/broken images. */
export default function ProductImage({ src, alt, category, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`product-image product-image--placeholder ${className}`} role="img" aria-label={alt}>
        <span aria-hidden="true">{CATEGORY_ICONS[category] ?? '🛍️'}</span>
      </div>
    );
  }

  return (
    <img
      className={`product-image ${className}`}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
