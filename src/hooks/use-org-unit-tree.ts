"use client";

import { useEffect, useMemo } from "react";
import { subscribeApiResource } from "@/hooks/api-resource-events";
import { useApiResource } from "@/hooks/use-api-resource";
import { catalogRecordIsActive } from "@/lib/catalog/record-status";
import { filterActiveOrgTree, flattenOrgTreeToUnits } from "@/lib/org/tree";
import type { OrgUnit, OrgUnitTreeNode } from "@/types/org";

type Options = {
  enabled?: boolean;
};

export function useOrgUnitTree(options?: Options) {
  const enabled = options?.enabled !== false;
  const { data, loading, error, refresh } = useApiResource<OrgUnitTreeNode[]>("org-units/tree", { enabled });

  useEffect(() => {
    if (!enabled) return;
    return subscribeApiResource("org-units", () => void refresh());
  }, [enabled, refresh]);

  const tree = useMemo(() => filterActiveOrgTree(data ?? []), [data]);

  const flat = useMemo((): OrgUnit[] => {
    return flattenOrgTreeToUnits(data ?? []).map((unit) => ({
      ...unit,
      active: catalogRecordIsActive(unit),
    }));
  }, [data]);

  return { tree, flat, loading: enabled ? loading : false, error, refresh };
}