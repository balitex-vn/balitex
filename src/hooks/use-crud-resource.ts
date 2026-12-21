"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiDelete, apiList, apiPatch, apiPost, ApiClientError } from "@/services/api";
import { toast } from "sonner";
import { notifyApiResourceChanged, subscribeApiResource } from "@/hooks/api-resource-events";
import type { ApiPage, ListQuery } from "@/types/api";

export type CrudResourceHandlers = {
  rows: Record<string, unknown>[];
  loading: boolean;
  mutating: boolean;
  reload: () => Promise<void>;
  create: (body: Record<string, unknown>) => Promise<Record<string, unknown>>;
  update: (id: string, body: Record<string, unknown>) => Promise<Record<string, unknown>>;
  remove: (id: string) => Promise<void>;
  setRows: (value: Record<string, unknown>[] | ((prev: Record<string, unknown>[]) => Record<string, unknown>[])) => void;
  page?: ApiPage;
  setPageIndex?: (index: number) => void;
  setPageSize?: (size: number) => void;
  setSearch?: (value: string) => void;
  search?: string;
  sort?: string;
  setSort?: (value: string | undefined) => void;
};

type Options = {
  enabled?: boolean;
  server?: boolean;
  query?: Record<string, unknown>;
};

function errorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return fallback;
}

export function useCrudResource(path: string, options?: Options) {
  const enabled = options?.enabled !== false;
  const server = options?.server === true;
  const staticQuery = options?.query;

  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(enabled);
  const [mutating, setMutating] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSizeState] = useState(20);
  const [search, setSearch] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [sort, setSortState] = useState<string | undefined>(undefined);
  const [page, setPage] = useState<ApiPage>({ number: 1, size: 20, total: 0 });
  const [reloadTick, setReloadTick] = useState(0);

  const staticQueryKey = JSON.stringify(staticQuery ?? {});
  const [requestKey, setRequestKey] = useState(`${enabled}:${path}:${server}:${staticQueryKey}`);
  const nextKey = `${enabled}:${path}:${server}:${staticQueryKey}`;
  if (requestKey !== nextKey) {
    setRequestKey(nextKey);
    setPageIndex(0);
    setLoading(enabled);
  }

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQ(search.trim()), server ? 300 : 0);
    return () => window.clearTimeout(timer);
  }, [search, server]);

  const listQuery = useMemo((): ListQuery & Record<string, unknown> => {
    if (!server) return { ...(staticQuery ?? {}) };
    return {
      ...(staticQuery ?? {}),
      page: pageIndex + 1,
      pageSize,
      ...(debouncedQ ? { q: debouncedQ } : {}),
      ...(sort ? { sort } : {}),
    };
  }, [debouncedQ, pageIndex, pageSize, server, sort, staticQuery]);

  const latestQueryRef = useRef(listQuery);
  useEffect(() => {
    latestQueryRef.current = listQuery;
  }, [listQuery]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    apiList<Record<string, unknown>>(path, server ? listQuery : staticQuery)
      .then((result) => {
        if (!cancelled) {
          setRows(result.data);
          setPage(result.page);
        }
      })
      .catch((e) => {
        if (!cancelled) {
          toast.error(errorMessage(e, "Không tải được dữ liệu"));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, listQuery, path, reloadTick, server, staticQuery]);

  useEffect(() => {
    if (!enabled) return;
    return subscribeApiResource(path, () => {
      setReloadTick((n) => n + 1);
    });
  }, [enabled, path]);

  const reload = useCallback(async () => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const result = await apiList<Record<string, unknown>>(
        path,
        server ? latestQueryRef.current : staticQuery,
      );
      setRows(result.data);
      setPage(result.page);
    } catch (e) {
      toast.error(errorMessage(e, "Không tải được dữ liệu"));
    } finally {
      setLoading(false);
    }
  }, [enabled, path, server, staticQuery]);

  const create = async (body: Record<string, unknown>) => {
    setMutating(true);
    try {
      const created = await apiPost<Record<string, unknown>>(path, body);
      if (server) {
        await reload();
      } else {
        setRows((prev) => [...prev, created]);
      }
      notifyApiResourceChanged(path);
      toast.success(`Đã tạo ${String(created.code ?? created.username ?? "bản ghi mới")}`);
      return created;
    } catch (e) {
      toast.error(errorMessage(e, "Tạo thất bại"));
      throw e;
    } finally {
      setMutating(false);
    }
  };

  const update = async (id: string, body: Record<string, unknown>) => {
    setMutating(true);
    try {
      const updated = await apiPatch<Record<string, unknown>>(`${path}/${encodeURIComponent(id)}`, body);
      if (server) {
        await reload();
      } else {
        setRows((prev) => prev.map((r) => (r.id === id ? updated : r)));
      }
      notifyApiResourceChanged(path);
      toast.success(`Đã cập nhật ${String(updated.code ?? updated.username ?? id)}`);
      return updated;
    } catch (e) {
      toast.error(errorMessage(e, "Cập nhật thất bại"));
      throw e;
    } finally {
      setMutating(false);
    }
  };

  const remove = async (id: string) => {
    setMutating(true);
    try {
      await apiDelete(`${path}/${encodeURIComponent(id)}`);
      if (server) {
        await reload();
      } else {
        setRows((prev) => prev.filter((r) => r.id !== id));
      }
      notifyApiResourceChanged(path);
      toast.success("Đã xóa bản ghi");
    } catch (e) {
      toast.error(errorMessage(e, "Xóa thất bại"));
      throw e;
    } finally {
      setMutating(false);
    }
  };

  return {
    rows,
    loading: enabled ? loading : false,
    mutating,
    reload,
    create,
    update,
    remove,
    setRows,
    page: server ? page : undefined,
    setPageIndex: server ? setPageIndex : undefined,
    setPageSize: server
      ? (size: number) => {
          setPageSizeState(size);
          setPageIndex(0);
        }
      : undefined,
    setSearch: server ? setSearch : undefined,
    search: server ? search : undefined,
    sort: server ? sort : undefined,
    setSort: server
      ? (next: string | undefined) => {
          setSortState(next);
          setPageIndex(0);
        }
      : undefined,
  };
}
