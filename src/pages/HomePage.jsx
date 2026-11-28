import { useMemo, useState } from 'react';
import { getProducts } from '../api/products.js';
import FiltersPanel from '../components/FiltersPanel.jsx';
import Pagination from '../components/Pagination.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ProductGridSkeleton from '../components/ProductGridSkeleton.jsx';
import StatePanel from '../components/StatePanel.jsx';
import { PAGE_SIZE } from '../config.js';
import { useAsync } from '../hooks/useAsync.js';
import { useCatalogParams } from '../hooks/useCatalogParams.js';
import { applyCatalogQuery, paginate, SORT_OPTIONS } from '../utils/catalogQuery.js';
import { formatCategory } from '../utils/format.js';

export default function HomePage() {
  const { status, data: products, error, retry } = useAsync(getProducts, []);
  const { query, update, clearFilters } = useCatalogParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const categories = useMemo(
    () => (products ? [...new Set(products.map((p) => p.category))].sort() : []),
    [products],
  );

  const results = useMemo(() => (products ? applyCatalogQuery(products, query) : []), [products, query]);
  const pageData = paginate(results, query.page, PAGE_SIZE);

  const goToPage = (page) => {
    update({ page: page > 1 ? page : undefined });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (status === 'error') {
    return (
      <StatePanel
        role="alert"
        icon="⚠️"
        title="Couldn't load products"
        message={error?.message}
        action={
          <button type="button" className="btn btn-primary" onClick={retry}>
            Retry
          </button>
        }
      />
    );
  }

  return (
    <>
      <nav className="category-strip" aria-label="Categories">
        <button
          type="button"
          className={`category-chip${!query.category ? ' is-active' : ''}`}
          onClick={() => update({ category: undefined })}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            className={`category-chip${query.category === c ? ' is-active' : ''}`}
            onClick={() => update({ category: c })}
          >
            {formatCategory(c)}
          </button>
        ))}
      </nav>

      <div className="listing">
        <div className={`listing__filters${filtersOpen ? ' is-open' : ''}`}>
          <FiltersPanel categories={categories} query={query} onChange={update} onClear={clearFilters} />
        </div>

        <section className="listing__results card" aria-labelledby="results-heading">
          <div className="listing__toolbar">
            <h1 id="results-heading" className="listing__heading">
              {query.q ? (
                <>
                  Results for “<strong>{query.q}</strong>”
                </>
              ) : query.category ? (
                formatCategory(query.category)
              ) : (
                'All Products'
              )}
              {status === 'success' && (
                <span className="listing__count" data-testid="result-count">
                  {pageData.total
                    ? ` (Showing ${pageData.start}–${pageData.end} of ${pageData.total} products)`
                    : ' (0 products)'}
                </span>
              )}
            </h1>

            <button
              type="button"
              className="btn btn-outline listing__filter-toggle"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((o) => !o)}
            >
              Filters
            </button>

            <div className="sort-tabs" role="group" aria-label="Sort by">
              <span className="sort-tabs__label">Sort By</span>
              {SORT_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  className={`sort-tabs__tab${query.sort === o.value ? ' is-active' : ''}`}
                  aria-pressed={query.sort === o.value}
                  onClick={() => update({ sort: o.value === 'relevance' ? undefined : o.value })}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          {status === 'pending' ? (
            <ProductGridSkeleton />
          ) : pageData.total === 0 ? (
            <StatePanel
              icon="🔎"
              title="Sorry, no results found!"
              message="Try checking your spelling or removing some filters."
              action={
                <button type="button" className="btn btn-primary" onClick={clearFilters}>
                  Clear filters
                </button>
              }
            />
          ) : (
            <>
              <div className="product-grid">
                {pageData.items.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              <Pagination page={pageData.page} totalPages={pageData.totalPages} onChange={goToPage} />
            </>
          )}
        </section>
      </div>
    </>
  );
}
