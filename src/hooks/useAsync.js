import { useCallback, useEffect, useState } from 'react';

const PENDING = { status: 'pending', data: undefined, error: null };

/**
 * Run an async function when `deps` change. Ignores stale responses (race-safe
 * when e.g. navigating quickly between product pages) and exposes retry().
 */
export function useAsync(asyncFn, deps) {
  const [state, setState] = useState(PENDING);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState(PENDING);
    asyncFn().then(
      (data) => active && setState({ status: 'success', data, error: null }),
      (error) => active && setState({ status: 'error', data: undefined, error }),
    );
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, retry };
}
