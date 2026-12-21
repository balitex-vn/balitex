"use client";

import { useEffect, useState } from "react";
import { apiListAll } from "@/services/api";

const cache = new Map<string, Promise<Record<string, unknown>[]>>();

function cacheKey(path: string, query?: Record<string, unknown>) {
  return `${path}:${JSON.stringify(query ?? {})}`;
}

export function useOptions(path: string, query?: Record<string, unknown>) {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const key = cacheKey(path, query);
  if (!cache.has(key)) {
      cache.set(
        key,
        apiListAll<Record<string, unknown>>(path, query).catch(() => [] as Record<string, unknown>[]),
      );
    }
    cache
      .get(key)!
      .then((rows) => {
        if (!cancelled) setItems(rows);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [path, JSON.stringify(query ?? {})]);

  return { items, loading };
}