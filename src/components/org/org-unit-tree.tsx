"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  ChevronDown,
  ChevronRight,
  Factory,
  Layers,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { buildOrgTree, type OrgTreeNode } from "@/lib/org/tree";
import type { OrgUnit } from "@/lib/org/types";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";

function typeIcon(type: OrgUnit["type"]) {
  if (type === "company") return Building2;
  if (type === "division") return Factory;
  if (type === "team") return Users;
  return Layers;
}

function TreeRow({
  node,
  depth,
  selectedId,
  expanded,
  onToggle,
  onSelect,
  onEdit,
}: {
  node: OrgTreeNode;
  depth: number;
  selectedId: string | null;
  expanded: Set<string>;
  onToggle: (id: string) => void;
  onSelect: (id: string) => void;
  onEdit?: (id: string) => void;
}) {
  const { t } = useI18n();
  const hasChildren = node.children.length > 0;
  const isOpen = expanded.has(node.id);
  const Icon = typeIcon(node.type);
  const selected = selectedId === node.id;

  return (
    <>
      <button
        type="button"
        className={cn(
          "flex w-full items-center gap-1 rounded-md py-1.5 pr-2 text-left text-sm transition-colors hover:bg-muted/80",
          selected && "bg-primary/10 font-medium text-primary",
          node.active === false && "opacity-50",
        )}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        onClick={() => onSelect(node.id)}
        onDoubleClick={() => onEdit?.(node.id)}
      >
        {hasChildren ? (
          <span
            className="flex size-6 shrink-0 items-center justify-center rounded-sm hover:bg-muted"
            onClick={(e) => {
              e.stopPropagation();
              onToggle(node.id);
            }}
            onKeyDown={(e) => e.stopPropagation()}
            role="presentation"
          >
            {isOpen ? <ChevronDown className="size-3.5 opacity-70" /> : <ChevronRight className="size-3.5 opacity-70" />}
          </span>
        ) : (
          <span className="size-6 shrink-0" />
        )}
        <Icon className="size-3.5 shrink-0 opacity-60" />
        <span className="min-w-0 flex-1 truncate">{node.name}</span>
        {node.segment ? (
          <Badge variant="outline" className="hidden max-w-[5.5rem] truncate px-1 py-0 text-[10px] font-normal sm:inline-flex">
            {enumLabel(t, "orgSegment", node.segment)}
          </Badge>
        ) : null}
      </button>
      {hasChildren && isOpen
        ? node.children.map((child) => (
            <TreeRow
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedId={selectedId}
              expanded={expanded}
              onToggle={onToggle}
              onSelect={onSelect}
              onEdit={onEdit}
            />
          ))
        : null}
    </>
  );
}

export function OrgUnitTree({
  units,
  selectedId,
  onSelect,
  onAddChild,
  onEdit,
  onDelete,
  className,
}: {
  units: OrgUnit[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onAddChild?: (parentId: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: () => void;
  className?: string;
}) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(units.map((u) => u.id)));

  useEffect(() => {
    setExpanded((prev) => {
      const next = new Set(prev);
      let changed = false;
      for (const u of units) {
        if (!prev.has(u.id)) {
          next.add(u.id);
          if (u.parentId) next.add(u.parentId);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [units]);

  const tree = useMemo(() => buildOrgTree(units.filter((u) => u.active !== false)), [units]);

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className={cn("flex min-h-0 flex-col gap-2 rounded-xl border bg-card p-2 shadow-sm", className)}>
      <Button variant="ghost" size="sm" className="h-7 justify-start px-2 text-xs" onClick={() => onSelect(null)}>
        {t("catalog.allUnits")}
      </Button>
      <div className="min-h-0 flex-1 overflow-y-auto px-1 pb-1">
        {tree.map((node) => (
          <TreeRow
            key={node.id}
            node={node}
            depth={0}
            selectedId={selectedId}
            expanded={expanded}
            onToggle={toggle}
            onSelect={onSelect}
            onEdit={onEdit}
          />
        ))}
      </div>
      {selectedId ? (
        <div className="flex flex-col gap-1 px-1">
          {onAddChild ? (
            <Button variant="secondary" size="sm" onClick={() => onAddChild(selectedId)}>
              {t("catalog.addChild")}
            </Button>
          ) : null}
          <div className="flex gap-1">
            {onEdit ? (
              <Button variant="outline" size="sm" className="flex-1" onClick={() => onEdit(selectedId)}>
                {t("common.edit")}
              </Button>
            ) : null}
            {onDelete ? (
              <Button variant="outline" size="sm" className="flex-1 text-destructive" onClick={onDelete}>
                {t("common.delete")}
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}