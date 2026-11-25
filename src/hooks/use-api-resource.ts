"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchApi } from "@/services/api";

export function useApiResource<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    return fetchApi<T>(path)
      .then((d) => {
        setData(d);
        return d;
      })
      .catch((e: Error) => {
        setError(e.message);
        throw e;
      })
      .finally(() => setLoading(false));
  }, [path]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { data, loading, error, refresh, setData };
}