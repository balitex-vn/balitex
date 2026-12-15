"use client";

import { useCallback, useEffect, useState } from "react";
import { createApi, deleteApi, fetchApi, updateApi } from "@/services/api";
import { toast } from "sonner";
import { notifyApiResourceChanged, subscribeApiResource } from "@/hooks/api-resource-events";

export type CrudResourceHandlers = {
  rows: Record<string, unknown>[];
  loading: boolean;
  mutating: boolean;
  reload: () => Promise<void>;
  create: (body: Record<string, unknown>) => Promise<Record<string, unknown>>;
  update: (id: string, body: Record<string, unknown>) => Promise<Record<string, unknown>>;
  remove: (id: string) => Promise<void>;
  setRows: (value: Record<string, unknown>[] | ((prev: Record<string, unknown>[]) => Record<string, unknown>[])) => void;
};

export function useCrudResource(path: string, options?: { enabled?: boolean }) {
  const enabled = options?.enabled !== false;
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(enabled);
  const [mutating, setMutating] = useState(false);
  const [requestKey, setRequestKey] = useState(`${enabled}:${path}`);
  const nextKey = `${enabled}:${path}`;
  if (requestKey !== nextKey) {
    setRequestKey(nextKey);
    setLoading(enabled);
  }

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    fetchApi<Record<string, unknown>[]>(path)
      .then((data) => {
        if (!cancelled) setRows(data);
      })
      .catch((e) => {
        if (!cancelled) toast.error(e instanceof Error ? e.message : "Không tải được dữ liệu");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, path]);

  const reload = useCallback(async () => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await fetchApi<Record<string, unknown>[]>(path);
      setRows(data);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Không tải được dữ liệu");
    } finally {
      setLoading(false);
    }
  }, [enabled, path]);

  useEffect(() => {
    if (!enabled) return;
    return subscribeApiResource(path, () => void reload());
  }, [enabled, path, reload]);

  const create = async (body: Record<string, unknown>) => {
    setMutating(true);
    try {
      const created = await createApi<Record<string, unknown>>(path, body);
      setRows((prev) => [...prev, created]);
      notifyApiResourceChanged(path);
      toast.success(`Đã tạo ${String(created.code ?? "bản ghi mới")}`);
      return created;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Tạo thất bại");
      throw e;
    } finally {
      setMutating(false);
    }
  };

  const update = async (id: string, body: Record<string, unknown>) => {
    setMutating(true);
    try {
      const updated = await updateApi<Record<string, unknown>>(path, id, body);
      setRows((prev) => prev.map((r) => (r.id === id ? updated : r)));
      notifyApiResourceChanged(path);
      toast.success(`Đã cập nhật ${String(updated.code ?? id)}`);
      return updated;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Cập nhật thất bại");
      throw e;
    } finally {
      setMutating(false);
    }
  };

  const remove = async (id: string) => {
    setMutating(true);
    try {
      await deleteApi(path, id);
      setRows((prev) => prev.filter((r) => r.id !== id));
      notifyApiResourceChanged(path);
      toast.success("Đã xóa bản ghi");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Xóa thất bại");
      throw e;
    } finally {
      setMutating(false);
    }
  };

  return { rows, loading, mutating, reload, create, update, remove, setRows };
}
