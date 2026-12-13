import { useCallback, useRef } from "react";

export function usePageCache<T>() {
  const cache = useRef(new Map<string, T>());

  const get = useCallback((key: string) => cache.current.get(key), []);

  const set = useCallback((key: string, value: T) => {
    cache.current.set(key, value);
  }, []);

  const clear = useCallback(() => {
    cache.current.clear();
  }, []);

  return { get, set, clear };
}