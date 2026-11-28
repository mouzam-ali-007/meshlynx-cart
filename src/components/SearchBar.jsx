import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getProducts } from '../api/products.js';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';
import { applyCatalogQuery } from '../utils/catalogQuery.js';

const MAX_SUGGESTIONS = 6;

/** Search box with debounced type-ahead suggestions (ARIA combobox pattern). */
export default function SearchBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const listId = useId();
  const wrapRef = useRef(null);

  const urlQuery = location.pathname === '/' ? new URLSearchParams(location.search).get('q') ?? '' : '';
  const [term, setTerm] = useState(urlQuery);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [catalog, setCatalog] = useState([]);
  const debounced = useDebouncedValue(term, 150);

  // Keep the box in sync when the URL changes (back button, "clear search", etc.).
  useEffect(() => setTerm(urlQuery), [urlQuery]);

  // Lazy-load the (cached) catalogue the first time the user focuses the box.
  const ensureCatalog = () => {
    if (!catalog.length) getProducts().then(setCatalog, () => {});
  };

  const suggestions = useMemo(() => {
    if (debounced.trim().length < 2) return [];
    return applyCatalogQuery(catalog, { q: debounced }).slice(0, MAX_SUGGESTIONS);
  }, [catalog, debounced]);

  useEffect(() => setActive(-1), [suggestions]);

  // Close on outside click.
  useEffect(() => {
    const onDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const submitSearch = (q) => {
    setOpen(false);
    const trimmed = q.trim();
    navigate(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : '/');
  };

  const goToProduct = (product) => {
    setOpen(false);
    navigate(`/product/${product.id}`);
  };

  const onKeyDown = (e) => {
    if (!open || !suggestions.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      goToProduct(suggestions[active]);
    }
  };

  const showList = open && suggestions.length > 0;

  return (
    <div className="search" ref={wrapRef}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          submitSearch(term);
        }}
      >
        <input
          type="search"
          className="search__input"
          placeholder="Search for products, brands and more"
          aria-label="Search products"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          value={term}
          onChange={(e) => {
            setTerm(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            ensureCatalog();
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
        />
        <button type="submit" className="search__btn" aria-label="Search">
          🔍
        </button>
      </form>

      {showList && (
        <ul id={listId} className="search__list" role="listbox">
          {suggestions.map((p, i) => (
            <li
              key={p.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'is-active' : undefined}
              onMouseDown={(e) => e.preventDefault()} // keep focus on the input
              onClick={() => goToProduct(p)}
            >
              <span className="search__title">{p.title}</span>
              <span className="search__meta">in {p.brand}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
