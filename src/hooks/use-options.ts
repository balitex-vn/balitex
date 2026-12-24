"use client";

import { useEffect, useState } from "react";
import { subscribeApiResource } from "@/hooks/api-resource-events";
import {
  dropOptionsCache,
  optionsCacheKey,
  peekOptionsCache,
  setOptionsCache,
} from "@/hooks/options-cache";
import { apiListAll } from "@/services/api";
import { getTokens } from "@/lib/auth/tokens";
import { useAuthStore } from "@/stores/auth-store";

export { invalidateOptionsCache } from "@/hooks/options-cache";

function fetchOptions(path: string, query: Record<string, unknown> | undefined, key: string) {
  const promise = apiListAll<Record<string, unknown>>(path, query)
    .then((rows) => {
      setOptionsCache(key, Promise.resolve(rows));
      return rows;
    })
    .catch((err) => {
      dropOptionsCache(key);
      throw err;
    });
  setOptionsCache(key, promise);
  return promise;
}

export function useOptions(path: string, query?: Record<string, unknown>) {
  const authReady = useAuthStore((s) => s.authReady);
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const queryKey = JSON.stringify(query ?? {});

  useEffect(() => {
    if (!authReady) {
      setLoading(true);
      return;
    }
    if (!userId || !getTokens()?.accessToken) {
      setItems([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const key = optionsCacheKey(path, query);
    setLoading(true);

    const run = () => {
      const pending = peekOptionsCache(key) ?? fetchOptions(path, query, key);
      pending
        .then((rows) => {
          if (!cancelled) setItems(rows);
        })
        .catch(() => {
          if (!cancelled) setItems([]);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };

    run();

    const unsubscribe = subscribeApiResource(path, () => {
      dropOptionsCache(key);
      if (!cancelled) run();
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [authReady, userId, path, queryKey]);

  return { items, loading };
}