"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, ChevronRight, Minus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDropdownMenu } from "@/hooks/use-dropdown-menu";
import { useI18n } from "@/lib/i18n/use-i18n";
import { buildOrgTree, getUnitPath, type OrgTreeNode } from "@/lib/org/tree";
import type { OrgUnit } from "@/lib/org/types";
import { foldVi } from "@/lib/ui/fold-vi";
import { cn } from "@/lib/utils";

type CheckState = "checked" | "indeterminate" | "unchecked";

function sameIds(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((id) => b.includes(id));
}

/** Toolbar filter: multi-select org units from the org tree. Selecting a node includes its subtree. */
export function OrgTreeFilter({
  units,
  value,
  onChange,
}: {
  units: OrgUnit[];
  /** Committed selection (explicitly checked node ids). */
  value: string[];
  onChange: (ids: string[]) => void;
}) {
  const { t } = useI18n();
  const anchorRef = useRef<HTMLDivElement>(null);
  const { open, setOpen, close, position, triggerRef, menuRef } = useDropdownMenu({
    positionAnchorRef: anchorRef,
    gap: 6,
  });

  const [draft, setDraft] = useState<string[]>(value);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [collapsedInSearch, setCollapsedInSearch] = useState<Set<string>>(() => new Set());

  const tree = useMemo(() => {
    const roots = buildOrgTree(units);
    // Skip the group root so the list starts at the companies (as in the mockup).
    if (roots.length === 1 && roots[0].type === "group") return roots[0].children;
    return roots;
  }, [units]);

  const byId = useMemo(() => new Map(units.map((u) => [u.id, u])), [units]);

  // Default expansion: companies and divisions, so factories are visible.
  const defaultExpanded = useMemo(() => {
    const out = new Set<string>();
    for (const u of units) if (u.type === "company" || u.type === "division") out.add(u.id);
    return out;
  }, [units]);

  const openPopover = () => {
    setDraft(value);
    setQuery("");
    const next = new Set(defaultExpanded);
    for (const id of value) {
      for (const ancestor of getUnitPath(units, id).slice(0, -1)) next.add(ancestor.id);
    }
    setExpanded(next);
    setCollapsedInSearch(new Set());
    setOpen(true);
    window.requestAnimationFrame(() => menuRef.current?.focus());
  };

  useEffect(() => {
    if (!open) return;
    window.requestAnimationFrame(() => menuRef.current?.focus());
  }, [open, menuRef]);

  const needle = foldVi(query.trim());

  /** When searching: ids of nodes to show (matches + ancestors) and nodes to expand. */
  const searchView = useMemo(() => {
    if (!needle) return null;
    const visible = new Set<string>();
    const expand = new Set<string>();
    const walk = (node: OrgTreeNode, ancestors: string[]): boolean => {
      const selfMatch = foldVi(node.name).includes(needle) || foldVi(node.code ?? "").includes(needle);
      let childMatch = false;
      for (const child of node.children) {
        if (walk(child, [...ancestors, node.id])) childMatch = true;
      }
      if (selfMatch) {
        const addAll = (n: OrgTreeNode) => {
          visible.add(n.id);
          for (const c of n.children) addAll(c);
        };
        addAll(node);
      }
      if (selfMatch || childMatch) {
        visible.add(node.id);
        for (const a of ancestors) visible.add(a);
        if (childMatch) expand.add(node.id);
        return true;
      }
      return false;
    };
    for (const root of tree) walk(root, []);
    return { visible, expand };
  }, [needle, tree]);

  const draftSet = useMemo(() => new Set(draft), [draft]);

  const stateOf = (node: OrgTreeNode): CheckState => {
    if (draftSet.has(node.id)) return "checked";
    const path = getUnitPath(units, node.id);
    if (path.slice(0, -1).some((a) => draftSet.has(a.id))) return "checked";
    const hasSelectedDescendant = (n: OrgTreeNode): boolean =>
      n.children.some((c) => draftSet.has(c.id) || hasSelectedDescendant(c));
    return hasSelectedDescendant(node) ? "indeterminate" : "unchecked";
  };

  const toggle = (node: OrgTreeNode) => {
    const state = stateOf(node);
    if (draftSet.has(node.id)) {
      setDraft((prev) => prev.filter((id) => id !== node.id));
      return;
    }
    const path = getUnitPath(units, node.id);
    const coveringAncestor = path.slice(0, -1).some((a) => draftSet.has(a.id));
    if (coveringAncestor || state === "checked") {
      // Covered by a checked ancestor: exclude this branch by unchecking the ancestor and
      // checking its other children along the path.
      const ancestorIndex = path.findIndex((a) => draftSet.has(a.id));
      const ancestor = path[ancestorIndex];
      const next = new Set(draft);
      next.delete(ancestor.id);
      // Re-select siblings along the path from the ancestor down to this node.
      const descendantsOf = new Map<string | null, OrgUnit[]>();
      for (const u of units) {
        const key = u.parentId || null;
        const list = descendantsOf.get(key) ?? [];
        list.push(u);
        descendantsOf.set(key, list);
      }
      for (let i = ancestorIndex; i < path.length - 1; i++) {
        const parent = path[i];
        const nextOnPath = path[i + 1];
        for (const sibling of descendantsOf.get(parent.id) ?? []) {
          if (sibling.id !== nextOnPath.id) next.add(sibling.id);
        }
      }
      setDraft([...next]);
      return;
    }
    // Check this node; drop redundant descendant selections.
    setDraft((prev) => {
      const kept = prev.filter((id) => !getUnitPath(units, id).some((a) => a.id === node.id && a.id !== id));
      return [...kept.filter((id) => id !== node.id), node.id];
    });
  };

  const toggleExpand = (id: string) => {
    if (searchView) {
      setCollapsedInSearch((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
      return;
    }
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const apply = () => {
    if (!sameIds(draft, value)) onChange(draft);
    close();
  };

  const clearAll = () => {
    setDraft([]);
    if (value.length) onChange([]);
    close();
  };

  const clearFromTrigger = () => {
    if (value.length) onChange([]);
  };

  const committedLabels = value.map((id) => byId.get(id)?.name ?? id);
  const triggerValue = !committedLabels.length
    ? t("table.filterAll")
    : committedLabels.length === 1
      ? committedLabels[0]
      : t("hr.filter.orgMore", { name: committedLabels[0], count: committedLabels.length - 1 });
  const hasSelection = value.length > 0;

  const renderNode = (node: OrgTreeNode, depth: number): React.ReactNode => {
    if (searchView && !searchView.visible.has(node.id)) return null;
    const children = node.children.filter((c) => !searchView || searchView.visible.has(c.id));
    const expandedNow = searchView
      ? searchView.expand.has(node.id) !== collapsedInSearch.has(node.id)
      : expanded.has(node.id);
    const state = stateOf(node);
    const explicit = draftSet.has(node.id);
    return (
      <div key={node.id}>
        <div
          className={cn(
            "flex h-[30px] items-center gap-1.5 rounded-md pr-2 text-xs",
            explicit && "bg-cham-soft",
          )}
          style={{ paddingLeft: 6 + depth * 18 }}
        >
          {children.length ? (
            <button
              type="button"
              aria-label={expandedNow ? t("hr.filter.collapse") : t("hr.filter.expand")}
              className="flex size-4 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted"
              onClick={() => toggleExpand(node.id)}
              tabIndex={-1}
            >
              {expandedNow ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
            </button>
          ) : (
            <span className="size-4 shrink-0" />
          )}
          <button
            type="button"
            role="checkbox"
            aria-checked={state === "indeterminate" ? "mixed" : state === "checked"}
            aria-label={node.name}
            onClick={() => toggle(node)}
            className="flex min-w-0 flex-1 items-center gap-2 rounded-sm py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/45"
          >
            <span
              aria-hidden
              className={cn(
                "flex size-[15px] shrink-0 items-center justify-center rounded-[4px] border",
                state === "unchecked" ? "border-slate-300 bg-background" : "border-cham bg-cham text-white",
              )}
            >
              {state === "checked" ? (
                <Check className="size-2.5 stroke-[3]" />
              ) : state === "indeterminate" ? (
                <Minus className="size-2.5 stroke-[3]" />
              ) : null}
            </span>
            <span
              className={cn(
                "min-w-0 flex-1 truncate",
                node.type === "company" && "font-semibold",
                (node.type === "division" || node.type === "factory") && "font-medium",
                explicit && "font-semibold text-cham",
              )}
              title={node.name}
            >
              {node.name}
            </span>
          </button>
        </div>
        {children.length && expandedNow ? children.map((child) => renderNode(child, depth + 1)) : null}
      </div>
    );
  };

  const anyVisible = !searchView || searchView.visible.size > 0;

  const menu =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={menuRef}
            role="dialog"
            tabIndex={-1}
            aria-label={t("hr.filter.org")}
            className="pointer-events-auto isolate z-[200] w-[340px] overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-[var(--shadow-elevated)] ring-1 ring-foreground/[0.06] outline-none"
            style={{ position: "fixed", top: position.top, left: position.left }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.stopPropagation();
                close();
                triggerRef.current?.focus();
              }
            }}
          >
            <div className="relative mx-2 mt-2 mb-1.5">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setCollapsedInSearch(new Set());
                }}
                placeholder={t("hr.filter.orgSearch")}
                aria-label={t("hr.filter.orgSearch")}
                className="h-[30px] w-full rounded-md border border-border bg-background pl-7 pr-7 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring/80 focus-visible:ring-2 focus-visible:ring-ring/35"
              />
              {query ? (
                <button
                  type="button"
                  aria-label={t("common.clear")}
                  className="absolute right-1.5 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                  onClick={() => {
                    setQuery("");
                    setCollapsedInSearch(new Set());
                  }}
                >
                  <X className="size-3" />
                </button>
              ) : null}
            </div>
            <div className="max-h-[min(26rem,calc(100vh-180px))] overflow-y-auto px-1.5 pb-1.5">
              {anyVisible ? (
                tree.map((node) => renderNode(node, 0))
              ) : (
                <p className="py-6 text-center text-xs text-muted-foreground">{t("table.noFilterMatch")}</p>
              )}
            </div>
            <div className="flex items-center justify-between border-t border-border bg-muted/40 px-3 py-2">
              <button
                type="button"
                className="rounded-sm text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/45 disabled:opacity-50"
                onClick={clearAll}
                disabled={!draft.length && !value.length}
              >
                {t("hr.filter.clear")}
              </button>
              <Button type="button" size="sm" className="h-7 px-2.5 text-xs" onClick={apply}>
                {t("hr.filter.apply")}
              </Button>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <div ref={anchorRef} data-slot="org-tree-filter" className="w-[15.5rem] shrink-0">
        <Button
          ref={triggerRef}
          type="button"
          variant="outline"
          size="sm"
          aria-expanded={open}
          aria-haspopup="dialog"
          title={committedLabels.length ? committedLabels.join(", ") : undefined}
          className={cn(
            "h-8 w-full max-w-none gap-1 border-border/80 bg-muted/35 px-2.5 text-xs shadow-none hover:bg-muted/55",
            open && "border-ring/80 bg-background ring-2 ring-ring/35",
            hasSelection && !open && "border-primary/25 bg-primary/[0.04]",
          )}
          onClick={() => (open ? close() : openPopover())}
        >
          <span className="flex min-w-0 flex-1 items-center gap-1 whitespace-nowrap">
            <span className="shrink-0 font-normal text-muted-foreground">{t("hr.filter.org")}:</span>
            <span className="min-w-0 flex-1 truncate text-left font-semibold text-foreground">{triggerValue}</span>
          </span>
          {hasSelection ? (
            <span
              role="button"
              tabIndex={0}
              aria-label={t("table.clearFilters")}
              title={t("table.clearFilters")}
              className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              onClick={(event) => {
                event.stopPropagation();
                clearFromTrigger();
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  event.stopPropagation();
                  clearFromTrigger();
                }
              }}
            >
              <X className="size-3" aria-hidden />
            </span>
          ) : null}
          <ChevronDown
            className={cn("size-3.5 shrink-0 text-muted-foreground transition-transform duration-200", open && "rotate-180")}
            aria-hidden
          />
        </Button>
      </div>
      {menu}
    </>
  );
}
