"use client";

import { useEffect, useMemo } from "react";
import { subscribeApiResource } from "@/hooks/api-resource-events";
import { useApiResource } from "@/hooks/use-api-resource";
import { filterActiveOrgTree, flattenOrgTreeToUnits } from "@/lib/org/tree";
import type { OrgUnit, OrgUnitTreeNode } from "@/types/org";

export function useOrgUnitTree() {
  const { data, loading, error, refresh } = useApiResource<OrgUnitTreeNode[]>("org-units/tree");

  useEffect(() => subscribeApiResource("org-units", () => void refresh()), [refresh]);

  const tree = useMemo(() => filterActiveOrgTree(data ?? []), [data]);

  const flat = useMemo((): OrgUnit[] => flattenOrgTreeToUnits(data ?? []), [data]);

  return { tree, flat, loading, error, refresh };
}