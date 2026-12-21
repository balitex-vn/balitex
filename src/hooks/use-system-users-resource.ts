"use client";

import { useCallback, useMemo, useState } from "react";
import type { Employee } from "@/lib/mock/seed";
import { useSystemUsersStore } from "@/stores/system-users-store";
import { toast } from "sonner";
import { translateApiError } from "@/lib/i18n/api-errors";
import { tGlobal } from "@/lib/i18n/translate-global";

type EmployeeLink = Pick<Employee, "id" | "name" | "orgUnitId" | "department">;

export function useSystemUsersResource(employees: EmployeeLink[] | undefined) {
  const users = useSystemUsersStore((s) => s.users);
  const createUser = useSystemUsersStore((s) => s.createUser);
  const updateUser = useSystemUsersStore((s) => s.updateUser);
  const deleteUser = useSystemUsersStore((s) => s.deleteUser);
  const [mutating, setMutating] = useState(false);

  const employeeList = useMemo(() => employees ?? [], [employees]);

  const rows = users as Record<string, unknown>[];

  const create = useCallback(
    async (body: Record<string, unknown>) => {
      setMutating(true);
      try {
        const result = createUser(body, employeeList);
        if ("error" in result) {
          toast.error(translateApiError(result.error));
          throw new Error(result.error);
        }
        toast.success(tGlobal("toast.createSuccess", { label: result.username }));
        return result as Record<string, unknown>;
      } finally {
        setMutating(false);
      }
    },
    [createUser, employeeList],
  );

  const update = useCallback(
    async (id: string, body: Record<string, unknown>) => {
      setMutating(true);
      try {
        const result = updateUser(id, body, employeeList);
        if ("error" in result) {
          toast.error(translateApiError(result.error));
          throw new Error(result.error);
        }
        toast.success(tGlobal("toast.updateSuccess", { label: result.username }));
        return result as Record<string, unknown>;
      } finally {
        setMutating(false);
      }
    },
    [updateUser, employeeList],
  );

  const remove = useCallback(
    async (id: string) => {
      setMutating(true);
      try {
        deleteUser(id);
        toast.success(tGlobal("toast.deleteSuccess"));
      } finally {
        setMutating(false);
      }
    },
    [deleteUser],
  );

  return { rows, loading: false, mutating, reload: async () => {}, create, update, remove, setRows: () => {} };
}