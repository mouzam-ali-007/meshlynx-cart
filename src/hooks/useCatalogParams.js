import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { parseCatalogQuery } from '../utils/catalogQuery.js';

/**
 * URL-backed listing state. Filters are shareable, bookmarkable and work with
 * the browser back button for free.
 */
export function useCatalogParams() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = useMemo(() => parseCatalogQuery(searchParams), [searchParams]);

  /** Merge a patch into the URL. Empty values are removed; any filter change resets paging. */
  const update = useCallback(
    (patch) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(patch)) {
          if (value === undefined || value === null || value === '') next.delete(key);
          else next.set(key, String(value));
        }
        if (!('page' in patch)) next.delete('page');
        return next;
      });
    },
    [setSearchParams],
  );

  const clearFilters = useCallback(() => {
    setSearchParams((prev) => {
      const next = new URLSearchParams();
      const q = prev.get('q');
      if (q) next.set('q', q); // keep the search term, drop the filters
      return next;
    });
  }, [setSearchParams]);

  return { query, update, clearFilters };
}
