"use client";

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
  className?: string;
};

export function DataTableRowActions({
  disabled,
  mode = "full",
  onView,
  onEdit,
  onDelete,
  className,
}: DataTableRowActionsProps) {
  const { t } = useI18n();
  const canMutate = mode !== "view";

  return (
    <div
      className={cn("flex justify-center sm:justify-end", className)}
      onClick={(event) => event.stopPropagation()}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            className={cn(
              "size-8 shrink-0 rounded-lg border-transparent bg-transparent text-muted-foreground shadow-none",
              "opacity-60 transition-[opacity,background-color,border-color,box-shadow,color,transform] duration-150",
              "hover:border-border/70 hover:bg-muted/65 hover:text-foreground hover:opacity-100 hover:shadow-sm",
              "group-hover/row:opacity-100 group-hover/row:text-foreground",
              "aria-expanded:border-primary/20 aria-expanded:bg-muted/75 aria-expanded:text-foreground aria-expanded:opacity-100 aria-expanded:shadow-[var(--shadow-soft)] aria-expanded:ring-2 aria-expanded:ring-ring/30",
              "data-popup-open:border-primary/20 data-popup-open:bg-muted/75 data-popup-open:text-foreground data-popup-open:opacity-100 data-popup-open:shadow-[var(--shadow-soft)] data-popup-open:ring-2 data-popup-open:ring-ring/30",
            )}
            disabled={disabled}
            aria-label={t("common.actionMenu")}
          >
            <MoreVertical className="size-[1.05rem]" strokeWidth={2.25} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          sideOffset={8}
          className="min-w-[11rem]"
          onClick={(event) => event.stopPropagation()}
        >
          <DropdownMenuItem className="gap-2.5" onClick={onView}>
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted/80 text-muted-foreground ring-1 ring-border/60">
              <Eye className="size-3.5" />
            </span>
            <span className="min-w-0">{t("common.view")}</span>
          </DropdownMenuItem>
          {canMutate && onEdit ? (
            <DropdownMenuItem className="gap-2.5" onClick={onEdit}>
              <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted/80 text-muted-foreground ring-1 ring-border/60">
                <Pencil className="size-3.5" />
              </span>
              <span className="min-w-0">{t("common.edit")}</span>
            </DropdownMenuItem>
          ) : null}
          {canMutate && onDelete ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" className="gap-2.5" onClick={onDelete}>
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-destructive/10 text-destructive ring-1 ring-destructive/15">
                  <Trash2 className="size-3.5" />
                </span>
                <span className="min-w-0">{t("common.delete")}</span>
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}