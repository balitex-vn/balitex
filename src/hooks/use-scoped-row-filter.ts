"use client";

import { useCallback } from "react";
import { matchesScope } from "@/lib/auth/scope";
import type { OrgUnit } from "@/lib/org/types";
import { useAuthStore } from "@/stores/auth-store";
import { useApiResource } from "@/hooks/use-api-resource";

export function useScopedRowFilter() {
  const user = useAuthStore((s) => s.user);
  const { data: orgUnits } = useApiResource<OrgUnit[]>("org-units");
  return useCallback(
    (row: Record<string, unknown>) => matchesScope(user, row, orgUnits ?? undefined),
    [orgUnits, user],
  );
}