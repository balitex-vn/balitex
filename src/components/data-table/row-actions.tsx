"use client";

import type { MouseEvent, PointerEvent } from "react";
import type { LucideIcon } from "lucide-react";
import { Eye, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  /** Always show the ⋮ menu, even when only one action is available. */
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

const rowActionTriggerClass =
  "size-7 shrink-0 rounded-md border-transparent bg-transparent text-muted-foreground shadow-none opacity-60 transition-[opacity,background-color,border-color,box-shadow,color,transform] duration-150 hover:border-border/70 hover:bg-muted/65 hover:text-foreground hover:opacity-100 hover:shadow-sm group-hover/row:opacity-100 group-hover/row:text-foreground aria-expanded:border-primary/20 aria-expanded:bg-muted/75 aria-expanded:text-foreground aria-expanded:opacity-100 aria-expanded:shadow-[var(--shadow-soft)] aria-expanded:ring-2 aria-expanded:ring-ring/30 data-popup-open:border-primary/20 data-popup-open:bg-muted/75 data-popup-open:text-foreground data-popup-open:opacity-100 data-popup-open:shadow-[var(--shadow-soft)] data-popup-open:ring-2 data-popup-open:ring-ring/30";

function stopRowClick(event: MouseEvent | PointerEvent) {
  event.stopPropagation();
}

export function DataTableRowActions({
  disabled,
  mode = "full",
  onView,
  onEdit,
  onDelete,
  extraActions = [],
  alwaysMenu = false,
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

  const shellClass = cn("flex justify-center sm:justify-end", className);

  if (actions.length === 1 && !alwaysMenu) {
    const action = actions[0];
    const Icon = action.icon;
    return (
      <div className={shellClass} onClick={stopRowClick} onPointerDown={stopRowClick}>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          className={cn(rowActionTriggerClass, "opacity-100")}
          disabled={disabled}
          aria-label={action.label}
          onClick={action.onClick}
        >
          <Icon className="size-3.5" strokeWidth={2.25} />
        </Button>
      </div>
    );
  }

  return (
    <div className={shellClass} onClick={stopRowClick} onPointerDown={stopRowClick}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            className={rowActionTriggerClass}
            disabled={disabled}
            aria-label={t("common.actionMenu")}
          >
            <MoreVertical className="size-3.5" strokeWidth={2.25} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          sideOffset={8}
          className="min-w-[11rem]"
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
                  className="gap-2.5"
                  onClick={action.onClick}
                >
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-md ring-1",
                      action.destructive
                        ? "bg-destructive/10 text-destructive ring-destructive/15"
                        : "bg-muted/80 text-muted-foreground ring-border/60",
                    )}
                  >
                    <Icon className="size-3.5" />
                  </span>
                  <span className="min-w-0">{action.label}</span>
                </DropdownMenuItem>
              </span>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}