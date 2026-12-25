"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Building2,
  ChevronDown,
  ChevronRight,
  Factory,
  Layers,
  ListTree,
  Network,
  Pencil,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { buildOrgTree } from "@/lib/org/tree";
import type { OrgUnitTreeNode } from "@/types/org";
import type { OrgUnit } from "@/lib/org/types";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";

/** Shared tree typography — between xs/sm for dense but readable rows. */
const treeLabelClass = "text-[13px] leading-5 tracking-[-0.01em]";
const treeTypeIconClass = "size-[15px] shrink-0 stroke-[1.75]";
const treeChevronClass = "size-3.5 stroke-[2] text-muted-foreground";
const treeActionIconClass = "size-[13px] stroke-[2.25]";
const emptyOrgUnits: OrgUnit[] = [];

const typeIcons = {
  group: Network,
  company: Building2,
  division: Layers,
  factory: Factory,
  department: Layers,
  team: Users,
} satisfies Record<OrgUnit["type"], typeof Layers>;

function TypeIcon({ type, className }: { type: OrgUnit["type"]; className?: string }) {
  const Icon = typeIcons[type] ?? Layers;
  return <Icon className={className} />;
}

function TreeRowAction({
  label,
  onClick,
  destructive,
  children,
}: {
  label: string;
  onClick: () => void;
  destructive?: boolean;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className={cn(
              "size-6 shrink-0 rounded-[8px] text-muted-foreground/90 shadow-none",
              "hover:bg-background/90 hover:text-foreground",
              destructive && "hover:bg-destructive/10 hover:text-destructive",
            )}
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="top" className="text-xs">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

function TreeRow({
  node,
  depth,
  selectedId,
  expanded,
  onToggle,
  onSelect,
  onEdit,
  onAddChild,
  onDelete,
}: {
  node: OrgUnitTreeNode;
  depth: number;
  selectedId: string | null;
  expanded: Set<string>;
  onToggle: (id: string) => void;
  onSelect: (id: string) => void;
  onEdit?: (id: string) => void;
  onAddChild?: (parentId: string) => void;
  onDelete?: (id: string) => void;
}) {
  const { t } = useI18n();
  const hasChildren = node.children.length > 0;
  const isOpen = expanded.has(node.id);
  const selected = selectedId === node.id;
  const canAddChild = Boolean(onAddChild) && node.type !== "team";
  const canDelete = Boolean(onDelete);
  const showActions = canAddChild || onEdit || canDelete;

  return (
    <>
      <div
        className={cn(
          "group/tree-row relative rounded-lg transition-colors",
          "hover:bg-muted/65",
          selected && "bg-primary/8 ring-1 ring-primary/12",
        )}
      >
        <div
          className={cn(
            "flex w-full min-w-0 items-center gap-1.5 py-2 pr-2",
            showActions && "max-md:pr-[4.5rem]",
            showActions &&
              "md:group-hover/tree-row:pr-[4.5rem] md:group-focus-within/tree-row:pr-[4.5rem]",
            showActions && selected && "md:pr-[4.5rem]",
          )}
          style={{ paddingLeft: `${depth * 14 + 6}px` }}
        >
          {hasChildren ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="size-7 shrink-0 rounded-md text-muted-foreground shadow-none hover:bg-muted/90"
              aria-expanded={isOpen}
              aria-label={isOpen ? t("common.collapse") : t("common.expand")}
              onClick={() => onToggle(node.id)}
            >
              {isOpen ? <ChevronDown className={treeChevronClass} /> : <ChevronRight className={treeChevronClass} />}
            </Button>
          ) : (
            <span className="size-7 shrink-0" aria-hidden />
          )}
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  className={cn(
                    "flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden rounded-lg text-left",
                    treeLabelClass,
                    selected ? "font-medium text-primary" : "font-normal text-foreground",
                    node.active === false && "opacity-50",
                  )}
                  onClick={() => onSelect(node.id)}
                  onDoubleClick={() => onEdit?.(node.id)}
                />
              }
            >
              <TypeIcon
                type={node.type}
                className={cn(
                  treeTypeIconClass,
                  selected ? "text-primary/75" : "text-muted-foreground/75",
                )}
              />
              <span className="min-w-0 flex-1 truncate whitespace-nowrap">{node.name}</span>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-xs">
              {node.name}
            </TooltipContent>
          </Tooltip>
        </div>
        {showActions ? (
          <div
            className={cn(
              "absolute inset-y-0 right-0 z-[1] flex items-center gap-px rounded-r-lg pr-1.5 pl-5",
              "bg-gradient-to-l from-card from-55% via-card/88 to-transparent",
              "group-hover/tree-row:from-muted/65 group-hover/tree-row:via-muted/55",
              selected && "from-primary/[0.08] via-primary/[0.06]",
              "opacity-100 md:pointer-events-none md:opacity-0 md:transition-opacity duration-150",
              "md:group-hover/tree-row:pointer-events-auto md:group-hover/tree-row:opacity-100",
              "md:group-focus-within/tree-row:pointer-events-auto md:group-focus-within/tree-row:opacity-100",
              selected && "md:pointer-events-auto md:opacity-100",
            )}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            {canAddChild ? (
              <TreeRowAction label={t("catalog.addChild")} onClick={() => onAddChild!(node.id)}>
                <Plus className={treeActionIconClass} />
              </TreeRowAction>
            ) : null}
            {onEdit ? (
              <TreeRowAction label={t("common.edit")} onClick={() => onEdit(node.id)}>
                <Pencil className={treeActionIconClass} />
              </TreeRowAction>
            ) : null}
            {canDelete ? (
              <TreeRowAction destructive label={t("common.delete")} onClick={() => onDelete!(node.id)}>
                <Trash2 className={treeActionIconClass} />
              </TreeRowAction>
            ) : null}
          </div>
        ) : null}
      </div>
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
              onAddChild={onAddChild}
              onDelete={onDelete}
            />
          ))
        : null}
    </>
  );
}

export function OrgUnitTree({
  units,
  tree: treeFromApi,
  selectedId,
  onSelect,
  onAddChild,
  onEdit,
  onDelete,
  className,
}: {
  /** Flat list — used when `tree` is not provided (mock / legacy). */
  units?: OrgUnit[];
  /** Pre-built tree from `GET /org-units/tree`. */
  tree?: OrgUnitTreeNode[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onAddChild?: (parentId: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  className?: string;
}) {
  const { t } = useI18n();
  const flatUnits = units ?? emptyOrgUnits;
  const knownUnitIdsRef = useRef<Set<string>>(new Set());
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(flatUnits.map((u) => u.id)));

  useEffect(() => {
    const entries: { id: string; parentId: string | null }[] = [];
    if (flatUnits.length) {
      for (const u of flatUnits) entries.push({ id: u.id, parentId: u.parentId });
    } else {
      const visit = (nodes: OrgUnitTreeNode[]) => {
        for (const n of nodes) {
          entries.push({ id: n.id, parentId: n.parentId });
          visit(n.children);
        }
      };
      visit(treeFromApi ?? []);
    }

    const known = knownUnitIdsRef.current;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- expand only newly added units in the tree data
    setExpanded((prev) => {
      const next = new Set(prev);
      let changed = false;
      for (const { id, parentId } of entries) {
        if (!known.has(id)) {
          next.add(id);
          if (parentId) next.add(parentId);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
    knownUnitIdsRef.current = new Set(entries.map((e) => e.id));
  }, [flatUnits, treeFromApi]);

  const tree = useMemo(() => {
    if (treeFromApi?.length) return treeFromApi;
    return buildOrgTree(flatUnits.filter((u) => u.active !== false)) as unknown as OrgUnitTreeNode[];
  }, [flatUnits, treeFromApi]);

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden rounded-xl border border-border bg-card p-2.5 shadow-e1",
        className,
      )}
    >
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          "h-9 w-full justify-start gap-2 rounded-lg px-2.5 font-medium",
          treeLabelClass,
          !selectedId ? "bg-muted/55 text-foreground" : "text-muted-foreground hover:text-foreground",
        )}
        onClick={() => onSelect(null)}
      >
        <ListTree className="size-4 shrink-0 stroke-[1.75] opacity-70" />
        {t("catalog.allUnits")}
      </Button>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-0 pb-0.5 pt-0.5 [scrollbar-gutter:stable]">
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
            onAddChild={onAddChild}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}