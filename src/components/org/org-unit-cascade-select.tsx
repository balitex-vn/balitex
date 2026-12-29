"use client";

import { useMemo } from "react";
import { FormSelectField } from "@/components/shared/form-field";
import { catalogRecordIsActive } from "@/lib/catalog/record-status";
import { enumLabel, type Translator } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { getUnitPath } from "@/lib/org/tree";
import type { OrgUnit } from "@/lib/org/types";

function sortUnits(a: OrgUnit, b: OrgUnit) {
  return (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name, "vi");
}

function childrenMap(units: OrgUnit[]) {
  const map = new Map<string, OrgUnit[]>();
  for (const unit of units) {
    const key = unit.parentId || "";
    const list = map.get(key) ?? [];
    list.push(unit);
    map.set(key, list);
  }
  for (const list of map.values()) {
    list.sort(sortUnits);
  }
  return map;
}

function levelLabel(t: Translator, options: OrgUnit[]): string {
  const types = new Set(options.map((o) => o.type));
  if (types.size === 1) {
    return enumLabel(t, "org", [...types][0]);
  }
  return t("hr.wizard.orgCascade.unit");
}

/** True when `unitId` has no active children (assignment target). */
export function isOrgUnitLeaf(units: OrgUnit[], unitId: string): boolean {
  if (!unitId) return false;
  const active = units.filter((u) => catalogRecordIsActive(u));
  return !active.some((u) => u.parentId === unitId);
}

/**
 * Cascading org-unit picks: root first (Balitex Group), then each selected
 * node's children until a leaf. `value` is the deepest selected unit id.
 */
export function OrgUnitCascadeSelect({
  units,
  value,
  onValueChange,
  required,
  invalid,
  includeUnitIds,
  idPrefix = "orgUnitId",
}: {
  units: OrgUnit[];
  value: string;
  onValueChange: (orgUnitId: string) => void;
  required?: boolean;
  invalid?: boolean;
  /** Inactive units that stay selectable (e.g. stored historical values). */
  includeUnitIds?: readonly (string | null | undefined)[];
  /** Prefix for field ids when several cascades share a form. */
  idPrefix?: string;
}) {
  const { t } = useI18n();
  const active = useMemo(() => {
    const keep = new Set((includeUnitIds ?? []).filter((id): id is string => Boolean(id)));
    if (keep.size > 0) {
      const allById = new Map(units.map((u) => [u.id, u]));
      for (const id of [...keep]) {
        let current = allById.get(id);
        while (current?.parentId) {
          keep.add(current.parentId);
          current = allById.get(current.parentId);
        }
      }
    }
    const list = units.filter((u) => catalogRecordIsActive(u) || keep.has(u.id));
    return list;
  }, [units, includeUnitIds]);
  const byParent = useMemo(() => childrenMap(active), [active]);
  const roots = byParent.get("") ?? [];

  const lockedGroupId = roots.find((unit) => unit.type === "group")?.id ?? roots[0]?.id ?? "";

  const pathIds = useMemo(() => {
    const fromValue = value ? getUnitPath(active, value).map((u) => u.id) : [];
    if (lockedGroupId && fromValue.length === 0) return [lockedGroupId];
    return fromValue;
  }, [active, lockedGroupId, value]);

  const levels = useMemo(() => {
    const out: { options: OrgUnit[]; selectedId: string }[] = [
      { options: roots, selectedId: pathIds[0] ?? "" },
    ];
    for (let i = 0; i < pathIds.length; i++) {
      const children = byParent.get(pathIds[i]) ?? [];
      if (children.length === 0) break;
      out.push({ options: children, selectedId: pathIds[i + 1] ?? "" });
    }
    return out;
  }, [byParent, pathIds, roots]);

  /** First incomplete level when the field is invalid (empty pick or non-leaf). */
  const invalidLevelIndex = useMemo(() => {
    if (!invalid) return -1;
    const emptyIdx = levels.findIndex((level) => !level.selectedId);
    if (emptyIdx >= 0) return emptyIdx;
    return Math.max(0, levels.length - 1);
  }, [invalid, levels]);

  const handleLevelChange = (index: number, nextId: string) => {
    if (index === 0 && pathIds[0] === lockedGroupId && !nextId) return;
    if (!nextId) {
      if (index <= 0) {
        onValueChange("");
        return;
      }
      onValueChange(pathIds[index - 1] ?? "");
      return;
    }
    onValueChange(nextId);
  };

  return (
    <div className="sm:col-span-12 grid gap-3 sm:grid-cols-12">
      {levels.map((level, index) => (
        <FormSelectField
          key={`org-cascade-${index}`}
          id={index === 0 ? idPrefix : `${idPrefix}-level-${index}`}
          label={levelLabel(t, level.options)}
          required={required && (index === 0 || Boolean(levels[index - 1]?.selectedId))}
          value={level.selectedId}
          disabled={index === 0 && level.selectedId === lockedGroupId}
          invalid={invalidLevelIndex === index}
          onValueChange={(nextId) => handleLevelChange(index, nextId)}
          options={level.options.map((u) => ({ value: u.id, label: u.name }))}
          layout="full"
        />
      ))}
    </div>
  );
}
