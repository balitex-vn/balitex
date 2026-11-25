"use client";

import { useCallback, useEffect, useState } from "react";
import { createApi, deleteApi, fetchApi, updateApi } from "@/services/api";
import { toast } from "sonner";

export function useCrudResource(path: string) {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [mutating, setMutating] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchApi<Record<string, unknown>[]>(path);
      setRows(data);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Không tải được dữ liệu");
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    reload();
  }, [reload]);

  const create = async (body: Record<string, unknown>) => {
    setMutating(true);
    try {
      const created = await createApi<Record<string, unknown>>(path, body);
      setRows((prev) => [...prev, created]);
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