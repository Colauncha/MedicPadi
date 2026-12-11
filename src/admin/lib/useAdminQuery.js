import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Loads data for a page and reloads whenever `key` changes.
 *
 * While a new request is in flight the previous data stays visible (with
 * `loading` true), so tables don't flash empty when paging or filtering.
 * Responses that arrive after the key has moved on are ignored.
 */
export function useAdminQuery(loader, key) {
  const loaderRef = useRef(loader);
  useEffect(() => {
    loaderRef.current = loader;
  });

  const [reloadCount, setReloadCount] = useState(0);
  const requestKey = `${key}#${reloadCount}`;
  const [result, setResult] = useState({ key: null, data: null, error: null });

  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(() => loaderRef.current())
      .then(
        (data) => {
          if (active) setResult({ key: requestKey, data, error: null });
        },
        (error) => {
          if (active) {
            setResult((prev) => ({ key: requestKey, data: prev.data, error }));
          }
        },
      );
    return () => {
      active = false;
    };
  }, [requestKey]);

  const reload = useCallback(() => setReloadCount((n) => n + 1), []);

  return {
    data: result.data,
    error: result.key === requestKey ? result.error : null,
    loading: result.key !== requestKey,
    reload,
  };
}
