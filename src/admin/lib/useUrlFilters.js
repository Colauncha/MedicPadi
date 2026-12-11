import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";

/**
 * Keeps a page's filters and page number in the query string, so the back
 * button and shared links reopen the same view. Changing any filter other
 * than `page` returns to page 1.
 */
export function useUrlFilters(defaults) {
  const [params, setParams] = useSearchParams();

  const values = useMemo(() => {
    const out = {};
    for (const [key, fallback] of Object.entries(defaults)) {
      const raw = params.get(key);
      if (raw === null) out[key] = fallback;
      else if (typeof fallback === "number") {
        const n = Number.parseInt(raw, 10);
        out[key] = Number.isFinite(n) && n > 0 ? n : fallback;
      } else out[key] = raw;
    }
    return out;
    // `defaults` is a literal at each call site; its contents never change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const update = useCallback(
    (changes) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(changes)) {
            if (value === undefined || value === null || value === "") next.delete(key);
            else next.set(key, String(value));
          }
          if (!("page" in changes)) next.delete("page");
          return next;
        },
        { replace: false },
      );
    },
    [setParams],
  );

  return [values, update];
}
