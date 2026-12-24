"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ColumnFiltersState } from "@tanstack/react-table";
import { facetColumnFiltersToListQuery } from "@/components/data-table/facet-columns";
import { apiDelete, apiList, apiPatch, apiPost } from "@/services/api";
import { toast } from "sonner";
import { notifyApiResourceChanged, subscribeApiResource } from "@/hooks/api-resource-events";
import { translateApiError } from "@/lib/i18n/api-errors";
import { tGlobal } from "@/lib/i18n/translate-global";
import type { ApiPage, ListQuery } from "@/types/api";

export type CrudMutationOptions = {
  /** Skip list reload / row merge until `applyLocalMutation` (e.g. after dialog exit). */
  deferLocalApply?: boolean;
};

export type CrudReloadOptions = {
  /** Refresh list data without the full-table initial skeleton (overlay on rows instead). */
  background?: boolean;
};

function crudToastLabel(record: Record<string, unknown>, fallback: string): string {
  const code = record.code;
  if (code != null && String(code).trim() !== "") return String(code);
  const username = record.username;
  if (username != null && String(username).trim() !== "") return String(username);
  const name = record.name;
  if (name != null && String(name).trim() !== "") return String(name);
  return fallback;
}

export type CrudResourceHandlers = {
  rows: Record<string, unknown>[];
  loading: boolean;
  refreshing: boolean;
  mutating: boolean;
  reload: (options?: CrudReloadOptions) => Promise<void>;
  create: (
    body: Record<string, unknown>,
    options?: CrudMutationOptions,
  ) => Promise<Record<string, unknown>>;
  update: (
    id: string,
    body: Record<string, unknown>,
    options?: CrudMutationOptions,
  ) => Promise<Record<string, unknown>>;
  applyLocalMutation: (
    kind: "create" | "update",
    record: Record<string, unknown>,
    id?: string,
  ) => Promise<void>;
  remove: (id: string) => Promise<void>;
  setRows: (value: Record<string, unknown>[] | ((prev: Record<string, unknown>[]) => Record<string, unknown>[])) => void;
  page?: ApiPage;
  setPageIndex?: (index: number) => void;
  setPageSize?: (size: number) => void;
  setSearch?: (value: string) => void;
  search?: string;
  sort?: string;
  setSort?: (value: string | undefined) => void;
  setFacetColumnFilters?: (filters: ColumnFiltersState) => void;
};

type Options = {
  enabled?: boolean;
  server?: boolean;
  query?: Record<string, unknown>;
  /** Initial server list sort (e.g. `-createdAt`). Cleared when the user picks another column. */
  defaultSort?: string;
  /** When false, failed list/reload does not show a toast (background loads). */
  toastOnLoadError?: boolean;
};

export function useCrudResource(path: string, options?: Options) {
  const enabled = options?.enabled !== false;
  const server = options?.server === true;
  const staticQuery = options?.query;
  const defaultSort = options?.defaultSort;
  const toastOnLoadError = options?.toastOnLoadError !== false;

  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(enabled);
  const [refreshing, setRefreshing] = useState(false);
  const [mutating, setMutating] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSizeState] = useState(20);
  const [search, setSearch] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [sort, setSortState] = useState<string | undefined>(() => defaultSort);
  const [facetListQuery, setFacetListQuery] = useState<Record<string, string>>({});
  const [page, setPage] = useState<ApiPage>({ number: 1, size: 20, total: 0 });
  const [reloadTick, setReloadTick] = useState(0);

  const staticQueryKey = JSON.stringify(staticQuery ?? {});
  const [requestKey, setRequestKey] = useState(`${enabled}:${path}:${server}:${staticQueryKey}`);
  const nextKey = `${enabled}:${path}:${server}:${staticQueryKey}`;
  if (requestKey !== nextKey) {
    setRequestKey(nextKey);
    setPageIndex(0);
    setFacetListQuery({});
    setSortState(defaultSort);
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
      ...facetListQuery,
    };
  }, [debouncedQ, facetListQuery, pageIndex, pageSize, server, sort, staticQuery]);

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
        if (!cancelled && toastOnLoadError) {
          toast.error(
            e instanceof Error ? translateApiError(e.message) : tGlobal("toast.loadFailed"),
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, listQuery, path, reloadTick, server, staticQuery, toastOnLoadError]);

  useEffect(() => {
    if (!enabled) return;
    return subscribeApiResource(path, () => {
      setReloadTick((n) => n + 1);
    });
  }, [enabled, path]);

  const reload = useCallback(async (options?: CrudReloadOptions) => {
    if (!enabled) {
      setLoading(false);
      setRefreshing(false);
      return;
    }
    if (options?.background) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      const result = await apiList<Record<string, unknown>>(
        path,
        server ? latestQueryRef.current : staticQuery,
      );
      setRows(result.data);
      setPage(result.page);
    } catch (e) {
      if (toastOnLoadError) {
        toast.error(
          e instanceof Error ? translateApiError(e.message) : tGlobal("toast.loadFailed"),
        );
      }
    } finally {
      if (options?.background) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  }, [enabled, path, server, staticQuery, toastOnLoadError]);

  const applyLocalMutation = useCallback(
    async (kind: "create" | "update", record: Record<string, unknown>, id?: string) => {
      if (kind === "update" && id) {
        setRows((prev) => prev.map((r) => (r.id === id ? record : r)));
      } else if (kind === "create") {
        if (server) {
          await reload({ background: true });
        } else {
          setRows((prev) => [...prev, record]);
        }
      }
      notifyApiResourceChanged(path);
    },
    [path, reload, server],
  );

  const create = async (body: Record<string, unknown>, options?: CrudMutationOptions) => {
    setMutating(true);
    try {
      const created = await apiPost<Record<string, unknown>>(path, body);
      if (!options?.deferLocalApply) {
        await applyLocalMutation("create", created);
      }
      toast.success(
        tGlobal("toast.createSuccess", {
          label: crudToastLabel(created, tGlobal("toast.newRecord")),
        }),
      );
      return created;
    } catch (e) {
      toast.error(
        e instanceof Error ? translateApiError(e.message) : tGlobal("toast.createFailed"),
      );
      throw e;
    } finally {
      setMutating(false);
    }
  };

  const update = async (id: string, body: Record<string, unknown>, options?: CrudMutationOptions) => {
    setMutating(true);
    try {
      const updated = await apiPatch<Record<string, unknown>>(`${path}/${encodeURIComponent(id)}`, body);
      if (!options?.deferLocalApply) {
        await applyLocalMutation("update", updated, id);
      }
      toast.success(
        tGlobal("toast.updateSuccess", {
          label: crudToastLabel(updated, id),
        }),
      );
      return updated;
    } catch (e) {
      toast.error(
        e instanceof Error ? translateApiError(e.message) : tGlobal("toast.updateFailed"),
      );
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
        await reload({ background: true });
      } else {
        setRows((prev) => prev.filter((r) => r.id !== id));
      }
      notifyApiResourceChanged(path);
      toast.success(tGlobal("toast.deleteSuccess"));
    } catch (e) {
      toast.error(
        e instanceof Error ? translateApiError(e.message) : tGlobal("toast.deleteFailed"),
      );
      throw e;
    } finally {
      setMutating(false);
    }
  };

  return {
    rows,
    loading: enabled ? loading : false,
    refreshing: enabled ? refreshing : false,
    mutating,
    reload,
    create,
    update,
    applyLocalMutation,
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
    setFacetColumnFilters: server
      ? (filters: ColumnFiltersState) => {
          setFacetListQuery(facetColumnFiltersToListQuery(filters));
          setPageIndex(0);
        }
      : undefined,
  };
}