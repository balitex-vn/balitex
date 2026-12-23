"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchApi } from "@/services/api";
import { subscribeApiResource } from "@/hooks/api-resource-events";

type Options = {
  enabled?: boolean;
};

export function useApiResource<T>(path: string, options?: Options) {
  const enabled = options?.enabled !== false;
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);
  const [resourcePath, setResourcePath] = useState(path);
  const [enabledFlag, setEnabledFlag] = useState(enabled);
  if (resourcePath !== path || enabledFlag !== enabled) {
    setResourcePath(path);
    setEnabledFlag(enabled);
    setLoading(enabled);
    setError(null);
  }

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setLoading(true);
    fetchApi<T>(path)
      .then((result) => {
        if (!cancelled) {
          setData(result);
          setError(null);
        }
        return result;
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, path]);

  const refresh = useCallback(() => {
    if (!enabled) {
      setLoading(false);
      return Promise.resolve(null as T);
    }
    setLoading(true);
    setError(null);
    return fetchApi<T>(path)
      .then((result) => {
        setData(result);
        return result;
      })
      .catch((e: Error) => {
        setError(e.message);
        throw e;
      })
      .finally(() => setLoading(false));
  }, [enabled, path]);

  useEffect(() => {
    if (!enabled) return;
    return subscribeApiResource(path, () => void refresh());
  }, [enabled, path, refresh]);

  return { data, loading: enabled ? loading : false, error, refresh, setData };
}