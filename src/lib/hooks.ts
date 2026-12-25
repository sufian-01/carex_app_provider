import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from './api';

/** Fetch on mount / deps change, optionally poll. Keeps previous data while refreshing. */
export function useQuery<T>(fn: () => Promise<T>, deps: unknown[], pollMs = 0) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState(true);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const run = useCallback(async () => {
    try { setData(await fnRef.current()); setError(null); }
    catch (e) { setError(e instanceof ApiError ? e : new ApiError(0, 'error', 'Something went wrong')); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    setLoading(true);
    run();
    if (!pollMs) return;
    const t = setInterval(() => { if (!document.hidden) run(); }, pollMs);
    return () => clearInterval(t);
  }, [run, pollMs, ...deps]); // eslint-disable-line react-hooks/exhaustive-deps
  return { data, error, loading, reload: run, setData };
}

export const errMsg = (e: unknown) => (e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
