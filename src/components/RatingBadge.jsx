import { formatCount } from '../utils/format.js';

export default function RatingBadge({ rating, count }) {
  const tone = rating >= 4 ? 'good' : rating >= 3 ? 'ok' : 'poor';
  return (
    <span className="rating">
      <span className={`rating__badge rating__badge--${tone}`} aria-label={`Rated ${rating} out of 5`}>
        {rating.toFixed(1)} ★
      </span>
      {count > 0 && <span className="rating__count">({formatCount(count)})</span>}
    </span>
  );
}
