const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const compact = new Intl.NumberFormat('en-IN');

/** 123456 -> "₹1,23,456" */
export const formatPrice = (amount) => inr.format(amount);

export const formatCount = (n) => compact.format(n);

export const discountPercent = (price, mrp) => (mrp > price ? Math.round((1 - price / mrp) * 100) : 0);

/** "home-appliances" -> "Home Appliances" */
export const formatCategory = (slug = '') =>
  slug
    .split('-')
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ');
