import { formatCategory } from '../utils/format.js';

export const PRICE_BUCKETS = [
  { label: 'Under ₹1,000', min: undefined, max: 1000 },
  { label: '₹1,000 – ₹5,000', min: 1000, max: 5000 },
  { label: '₹5,000 – ₹20,000', min: 5000, max: 20000 },
  { label: '₹20,000 – ₹50,000', min: 20000, max: 50000 },
  { label: 'Over ₹50,000', min: 50000, max: undefined },
];

const RATING_OPTIONS = [4, 3];

export default function FiltersPanel({ categories, query, onChange, onClear }) {
  const hasFilters =
    query.category || query.minPrice !== undefined || query.maxPrice !== undefined || query.minRating !== undefined;

  return (
    <aside className="filters" aria-label="Filters">
      <div className="filters__head">
        <h2>Filters</h2>
        {hasFilters && (
          <button type="button" className="link-btn" onClick={onClear}>
            Clear all
          </button>
        )}
      </div>

      <fieldset className="filters__group">
        <legend>Category</legend>
        <label className="filters__option">
          <input
            type="radio"
            name="category"
            checked={!query.category}
            onChange={() => onChange({ category: undefined })}
          />
          All categories
        </label>
        {categories.map((c) => (
          <label key={c} className="filters__option">
            <input
              type="radio"
              name="category"
              checked={query.category === c}
              onChange={() => onChange({ category: c })}
            />
            {formatCategory(c)}
          </label>
        ))}
      </fieldset>

      <fieldset className="filters__group">
        <legend>Price</legend>
        {PRICE_BUCKETS.map((b) => {
          const checked = query.minPrice === b.min && query.maxPrice === b.max;
          return (
            <label key={b.label} className="filters__option">
              <input
                type="checkbox"
                checked={checked}
                onChange={() =>
                  onChange(checked ? { minPrice: undefined, maxPrice: undefined } : { minPrice: b.min, maxPrice: b.max })
                }
              />
              {b.label}
            </label>
          );
        })}
      </fieldset>

      <fieldset className="filters__group">
        <legend>Customer Ratings</legend>
        {RATING_OPTIONS.map((r) => {
          const checked = query.minRating === r;
          return (
            <label key={r} className="filters__option">
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onChange({ minRating: checked ? undefined : r })}
              />
              {r}★ &amp; above
            </label>
          );
        })}
      </fieldset>
    </aside>
  );
}
