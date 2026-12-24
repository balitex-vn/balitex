import { catalogRecordIsActive } from "@/lib/catalog/record-status";
import type { OrgUnit as ApiOrgUnit, OrgUnitTreeNode } from "@/types/org";
import type { OrgSegment, OrgUnit, OrgUnitType } from "@/lib/org/types";

export type OrgTreeNode = OrgUnit & { children: OrgTreeNode[] };

function parentKey(parentId: OrgUnit["parentId"]): string {
  return parentId ? parentId : "__root__";
}

export function flattenOrgTreeToUnits(nodes: OrgUnitTreeNode[]): ApiOrgUnit[] {
  const out: ApiOrgUnit[] = [];
  function walk(list: OrgUnitTreeNode[]) {
    for (const node of list) {
      const { children, ...unit } = node;
      out.push(unit);
      walk(children);
    }
  }
  walk(nodes);
  return out;
}

export function filterActiveOrgTree(nodes: OrgUnitTreeNode[]): OrgUnitTreeNode[] {
  return nodes
    .filter((n) => catalogRecordIsActive(n))
    .map((n) => ({
      ...n,
      children: filterActiveOrgTree(n.children),
    }));
}

export function buildOrgTree(units: OrgUnit[]): OrgTreeNode[] {
  const byParent = new Map<string, OrgUnit[]>();
  for (const unit of units) {
    const key = parentKey(unit.parentId);
    const list = byParent.get(key) ?? [];
    list.push(unit);
    byParent.set(key, list);
  }
  for (const list of byParent.values()) {
    list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name, "vi"));
  }

  function toNode(unit: OrgUnit): OrgTreeNode {
    return {
      ...unit,
      children: (byParent.get(unit.id) ?? []).map(toNode),
    };
  }

  const roots = byParent.get("__root__") ?? [];
  return roots.map(toNode);
}

export function getUnitPath(units: OrgUnit[], unitId: string): OrgUnit[] {
  const byId = new Map(units.map((u) => [u.id, u]));
  const path: OrgUnit[] = [];
  let current = byId.get(unitId);
  while (current) {
    path.unshift(current);
    current = current.parentId != null && current.parentId !== "" ? byId.get(current.parentId) : undefined;
  }
  return path;
}

export function formatUnitPath(units: OrgUnit[], unitId: string, separator = " / "): string {
  return getUnitPath(units, unitId)
    .map((u) => u.name)
    .join(separator);
}

export function getDescendantIds(units: OrgUnit[], rootId: string): Set<string> {
  const childrenByParent = new Map<string, string[]>();
  for (const unit of units) {
    if (!unit.parentId) continue;
    const list = childrenByParent.get(unit.parentId) ?? [];
    list.push(unit.id);
    childrenByParent.set(unit.parentId, list);
  }
  const out = new Set<string>([rootId]);
  const stack = [rootId];
  while (stack.length) {
    const id = stack.pop()!;
    for (const childId of childrenByParent.get(id) ?? []) {
      if (!out.has(childId)) {
        out.add(childId);
        stack.push(childId);
      }
    }
  }
  return out;
}

export function inferSegment(unit: OrgUnit, units: OrgUnit[]): OrgSegment {
  if (unit.segment) return unit.segment;
  const path = getUnitPath(units, unit.id);
  for (const node of path) {
    if (node.segment) return node.segment;
  }
  if (unit.type === "team") return "production_direct";
  if (unit.type === "department") {
    const parent = units.find((u) => u.id === unit.parentId);
    if (parent?.type === "factory") return "production_support";
    if (parent?.type === "division" && parent.segment !== "office") return "production_support";
  }
  if (unit.type === "factory") return "production_support";
  if (unit.type === "division" && unit.id !== path[0]?.id) return "production_support";
  return "office";
}

export function isOfficeWorkUnit(units: OrgUnit[], unitId: string): boolean {
  const unit = units.find((u) => u.id === unitId);
  if (!unit) return false;
  return inferSegment(unit, units) === "office";
}

export function getOrgRootUnit(units: OrgUnit[]): OrgUnit | undefined {
  return units.find((u) => u.parentId == null || u.parentId === "");
}

export function hasOrgRoot(units: OrgUnit[]): boolean {
  return getOrgRootUnit(units) !== undefined;
}

const PARENT_TYPES: Record<OrgUnitType, OrgUnitType[] | null> = {
  group: null,
  company: ["group"],
  division: ["company"],
  factory: ["division"],
  department: ["company", "division", "factory"],
  team: ["factory"],
};

export function validateOrgUnit(
  units: OrgUnit[],
  draft: Pick<OrgUnit, "id" | "parentId" | "type">,
): string | null {
  const otherRoot = units.find((u) => !u.parentId && u.id !== draft.id);
  if (!draft.parentId) {
    if (draft.type !== "group") return "api.orgOnlyGroupRoot";
    if (otherRoot) return "api.orgSingleRoot";
    return null;
  }
  if (draft.type === "group") return "api.orgGroupNoParent";
  if (draft.parentId === draft.id) return "api.orgSelfParent";

  const descendants = getDescendantIds(units, draft.id);
  if (descendants.has(draft.parentId)) return "api.orgDescendantParent";

  const parent = units.find((u) => u.id === draft.parentId);
  if (!parent) return "api.orgParentNotFound";
  if (parent.type === "team") return "api.orgTeamNoChildren";

  const allowed = PARENT_TYPES[draft.type];
  if (allowed && !allowed.includes(parent.type)) {
    return "api.orgInvalidParentType";
  }
  return null;
}

export function flattenOrgTree(nodes: OrgTreeNode[]): OrgTreeNode[] {
  const out: OrgTreeNode[] = [];
  function walk(list: OrgTreeNode[]) {
    for (const node of list) {
      out.push(node);
      walk(node.children);
    }
  }
  walk(nodes);
  return out;
}

export function orgUnitSelectOptions(units: OrgUnit[], activeOnly = true): { value: string; label: string }[] {
  const list = activeOnly
    ? units.filter((u) => u.active !== false && u.status !== "inactive")
    : units;
  const tree = buildOrgTree(list);
  const flat = flattenOrgTree(tree);
  return flat
    .filter((u) => u.type !== "group" && u.type !== "company")
    .map((u) => ({
      value: u.id,
      label: formatUnitPath(list, u.id),
    }));
}

/** Parent picker — includes group/company so new units can attach under the org tree. */
export function orgUnitParentSelectOptions(
  units: OrgUnit[],
  activeOnly = true,
): { value: string; label: string }[] {
  const list = activeOnly
    ? units.filter((u) => u.active !== false && u.status !== "inactive")
    : units;
  const tree = buildOrgTree(list);
  const flat = flattenOrgTree(tree);
  return flat
    .filter((u) => u.type !== "team")
    .map((u) => ({
      value: u.id,
      label: u.type === "group" || u.type === "company" ? u.name : formatUnitPath(list, u.id),
    }));
}
