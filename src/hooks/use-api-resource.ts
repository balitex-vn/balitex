"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchApi } from "@/services/api";
import { subscribeApiResource } from "@/hooks/api-resource-events";

export function useApiResource<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resourcePath, setResourcePath] = useState(path);
  if (resourcePath !== path) {
    setResourcePath(path);
    setLoading(true);
    setError(null);
  }

  useEffect(() => {
    let cancelled = false;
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
  }, [path]);

  const refresh = useCallback(() => {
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
  }, [path]);

  useEffect(() => subscribeApiResource(path, () => void refresh()), [path, refresh]);

  return { data, loading, error, refresh, setData };
}
