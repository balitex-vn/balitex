"use client";

import type { MouseEvent, PointerEvent } from "react";
import type { LucideIcon } from "lucide-react";
import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
  /**
   * @deprecated No longer used. Row actions always render as a single "⋯"
   * button that opens the action menu.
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

function stopRowClick(event: MouseEvent | PointerEvent) {
  event.stopPropagation();
}

type ActionTone = "destructive" | "view" | "edit" | "positive" | "password" | "default";

const POSITIVE_RE = /(mở khóa|kích hoạt|duyệt|khôi phục|unlock|activate|approve|enable|restore)/;
const DESTRUCTIVE_RE = /(xóa|xoá|khóa|hủy|delete|remove|lock|cancel|disable|deactivate)/;
const VIEW_RE = /(xem|chi tiết|view|detail)/;
const EDIT_RE = /(sửa|cập nhật|edit|update)/;
const PASSWORD_RE = /(mật khẩu|đặt lại|password|reset)/;

function getActionTone(action: DataTableRowAction): ActionTone {
  const label = action.label.toLocaleLowerCase("vi");
  if (POSITIVE_RE.test(label)) return "positive";
  if (action.destructive || DESTRUCTIVE_RE.test(label)) return "destructive";
  if (VIEW_RE.test(label)) return "view";
  if (EDIT_RE.test(label)) return "edit";
  if (PASSWORD_RE.test(label)) return "password";
  return "default";
}

const toneIconClass: Record<ActionTone, string> = {
  destructive: "text-red-600 fill-red-500/12 dark:text-red-400",
  view: "text-blue-600 fill-blue-500/15 dark:text-blue-400",
  edit: "text-amber-600 fill-amber-500/15 dark:text-amber-400",
  positive: "text-emerald-600 fill-emerald-500/15 dark:text-emerald-400",
  password: "text-indigo-600 fill-indigo-500/15 dark:text-indigo-400",
  default: "text-slate-600 fill-slate-400/15 dark:text-slate-400",
};

/** Every item shares the exact same fixed 36px height and never wraps. */
const menuItemClass =
  "h-9 min-h-9 gap-2.5 rounded-[7px] px-2.5 py-0 text-[13px] leading-none font-medium whitespace-nowrap hover:bg-slate-200/75 focus-visible:bg-slate-200/75 data-highlighted:bg-slate-200/75 dark:hover:bg-slate-700/70 dark:focus-visible:bg-slate-700/70 dark:data-highlighted:bg-slate-700/70";

const destructiveItemClass =
  "text-red-600 hover:bg-red-100/90 hover:text-red-700 focus:bg-red-100/90 focus:text-red-700 focus-visible:bg-red-100/90 focus-visible:text-red-700 data-highlighted:bg-red-100/90 data-highlighted:text-red-700 data-[variant=destructive]:hover:bg-red-100/90 data-[variant=destructive]:focus-visible:bg-red-100/90 data-[variant=destructive]:data-highlighted:bg-red-100/90 data-[variant=destructive]:data-highlighted:text-red-700 dark:text-red-400 dark:hover:bg-red-950/60 dark:focus:bg-red-950/60 dark:focus-visible:bg-red-950/60 dark:data-highlighted:bg-red-950/60 dark:data-[variant=destructive]:focus-visible:bg-red-950/60 dark:data-[variant=destructive]:data-highlighted:bg-red-950/60 dark:data-highlighted:text-red-300";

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

  return (
    <div
      className={cn("flex justify-center sm:justify-end", className)}
      onClick={stopRowClick}
      onPointerDown={stopRowClick}
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground data-popup-open:border-border data-popup-open:bg-muted data-popup-open:text-foreground data-open:border-border data-open:bg-muted data-open:text-foreground disabled:pointer-events-none disabled:opacity-50"
              disabled={disabled}
              aria-label={t("common.actionMenu")}
              onClick={stopRowClick}
              onPointerDown={stopRowClick}
            />
          }
        >
          <MoreHorizontal className="size-4" strokeWidth={2.25} />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          sideOffset={6}
          className="w-auto min-w-[196px] rounded-[10px] border border-border bg-card p-[5px] shadow-e2 ring-0 backdrop-blur-none"
          onClick={stopRowClick}
        >
          {actions.map((action) => {
            const Icon = action.icon;
            const tone = getActionTone(action);
            const destructive = tone === "destructive";
            return (
              <DropdownMenuItem
                key={action.key}
                variant={destructive ? "destructive" : "default"}
                className={cn(menuItemClass, destructive && destructiveItemClass)}
                onClick={action.onClick}
              >
                <Icon
                  className={cn("size-[15px] h-[15px] w-[15px] shrink-0", toneIconClass[tone])}
                  strokeWidth={2}
                />
                <span className="whitespace-nowrap">{action.label}</span>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
