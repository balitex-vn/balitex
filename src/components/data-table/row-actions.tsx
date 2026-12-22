"use client";

import type { MouseEvent, PointerEvent } from "react";
import type { LucideIcon } from "lucide-react";
import { Eye, MoreVertical, Pencil, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";

export type DataTableRowActionsProps = {
  disabled?: boolean;
  mode?: "full" | "view";
  onView: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  /** Appended after view (and before inline edit/delete when mode is full). */
  extraActions?: DataTableRowAction[];
  /**
   * @deprecated No longer used. Actions render as segmented icon buttons
   * (overflow into a ⋮ menu only when there are more than 3 actions).
   */
  alwaysMenu?: boolean;
  className?: string;
};

export type DataTableRowAction = {
  key: string;
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  destructive?: boolean;
};

const segmentClass =
  "inline-flex h-7 w-7 shrink-0 items-center justify-center transition-colors outline-none disabled:pointer-events-none disabled:opacity-50";

const defaultSegmentClass =
  "text-muted-foreground hover:bg-muted/80 hover:text-foreground focus-visible:bg-muted/80 data-popup-open:bg-muted/80 data-popup-open:text-foreground";

const destructiveSegmentClass =
  "text-destructive/80 hover:bg-destructive/10 hover:text-destructive focus-visible:bg-destructive/10";

function stopRowClick(event: MouseEvent | PointerEvent) {
  event.stopPropagation();
}

function ActionSegment({ action, disabled }: { action: DataTableRowAction; disabled?: boolean }) {
  const Icon = action.icon;
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            className={cn(
              segmentClass,
              action.destructive ? destructiveSegmentClass : defaultSegmentClass,
            )}
            disabled={disabled}
            aria-label={action.label}
            onClick={(event) => {
              stopRowClick(event);
              action.onClick();
            }}
            onPointerDown={stopRowClick}
          />
        }
      >
        <Icon className="size-3.5" strokeWidth={2.25} />
      </TooltipTrigger>
      <TooltipContent side="top" align="end">{action.label}</TooltipContent>
    </Tooltip>
  );
}

function OverflowMenu({
  actions,
  disabled,
  label,
}: {
  actions: DataTableRowAction[];
  disabled?: boolean;
  label: string;
}) {
  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  className={cn(segmentClass, defaultSegmentClass)}
                  disabled={disabled}
                  aria-label={label}
                  onClick={stopRowClick}
                  onPointerDown={stopRowClick}
                />
              }
            />
          }
        >
          <MoreVertical className="size-3.5" strokeWidth={2.25} />
        </TooltipTrigger>
        <TooltipContent side="top" align="end">{label}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent
        align="end"
        sideOffset={6}
        className="w-max min-w-[10rem]"
        onClick={stopRowClick}
      >
        {actions.map((action, index) => {
          const Icon = action.icon;
          const showSeparator = action.destructive && index > 0;
          return (
            <span key={action.key} className="contents">
              {showSeparator ? <DropdownMenuSeparator /> : null}
              <DropdownMenuItem
                variant={action.destructive ? "destructive" : "default"}
                className="min-h-8 gap-2 whitespace-nowrap px-2 py-1.5"
                onClick={action.onClick}
              >
                <Icon
                  className={cn(
                    "size-3.5",
                    action.destructive ? "text-destructive" : "text-muted-foreground",
                  )}
                  strokeWidth={2.25}
                />
                <span className="whitespace-nowrap">{action.label}</span>
              </DropdownMenuItem>
            </span>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function DataTableRowActions({
  disabled,
  mode = "full",
  onView,
  onEdit,
  onDelete,
  extraActions = [],
  className,
}: DataTableRowActionsProps) {
  const { t } = useI18n();
  const canMutate = mode !== "view";

  const actions: DataTableRowAction[] = [
    { key: "view", label: t("common.view"), icon: Eye, onClick: onView },
    ...extraActions,
  ];
  if (canMutate && onEdit) {
    actions.push({ key: "edit", label: t("common.edit"), icon: Pencil, onClick: onEdit });
  }
  if (canMutate && onDelete) {
    actions.push({
      key: "delete",
      label: t("common.delete"),
      icon: Trash2,
      onClick: onDelete,
      destructive: true,
    });
  }

  if (!actions.length) return null;

  const useOverflow = actions.length > 3;
  const inlineActions = useOverflow ? actions.slice(0, 2) : actions;
  const overflowActions = useOverflow ? actions.slice(2) : [];

  return (
    <div
      className={cn("flex justify-center sm:justify-end", className)}
      onClick={stopRowClick}
      onPointerDown={stopRowClick}
    >
      <div className="inline-flex items-center divide-x divide-border/70 overflow-hidden rounded-lg border border-border/80 bg-background shadow-2xs">
        {inlineActions.map((action) => (
          <ActionSegment key={action.key} action={action} disabled={disabled} />
        ))}
        {useOverflow ? (
          <OverflowMenu
            actions={overflowActions}
            disabled={disabled}
            label={t("common.actionMenu")}
          />
        ) : null}
      </div>
    </div>
  );
}
