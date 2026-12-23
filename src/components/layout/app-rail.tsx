"use client";

import { Link, useLocation } from "react-router-dom";
import { Search } from "lucide-react";
import { BrandMark } from "@/components/brand/brand-mark";
import { useTodayInbox } from "@/components/inbox/today-inbox";
import { UserMenu } from "@/components/layout/user-menu";
import { blockIcons } from "@/lib/auth/nav-meta";
import { blockForPath, blockHref, navBlocks, POST_LOGIN_HREF } from "@/lib/auth/navigation";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

/** Tasteful per-block icon colors (Option 4 palette), drawn directly beside/above labels. */
const blockIconColors: Record<string, string> = {
  today: "text-blue-600 dark:text-blue-400",
  people: "text-indigo-600 dark:text-indigo-400",
  production: "text-amber-600 dark:text-amber-400",
  stock: "text-cyan-600 dark:text-cyan-400",
  finance: "text-emerald-600 dark:text-emerald-400",
  reports: "text-sky-600 dark:text-sky-400",
  system: "text-violet-600 dark:text-violet-400",
};

export const railItemClass =
  "relative flex w-14 flex-col items-center gap-[3px] rounded-lg border border-transparent pt-[7px] pb-1.5 text-[10px] font-medium leading-tight text-neutral transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30";

/** Slim icon rail: the 7 business blocks (Concept 1). Blocks with no released screen are shown dimmed. */
export function AppRail({ onOpenSearch, className }: { onOpenSearch: () => void; className?: string }) {
  const { pathname } = useLocation();
  const user = useAuthStore((s) => s.user);
  const { t } = useI18n();
  const inbox = useTodayInbox();
  if (!user) return null;
  const active = blockForPath(pathname);

  return (
    <nav
      aria-label={t("nav.ariaMain")}
      className={cn("w-[68px] shrink-0 flex-col items-center gap-0.5 border-r border-sidebar-border bg-sidebar py-3", className)}
    >
      <Link to={POST_LOGIN_HREF} aria-label={t("brand.product")} className="mb-3.5 rounded-[9px] outline-none focus-visible:ring-3 focus-visible:ring-ring/30">
        <BrandMark title="" className="size-[34px] text-[17px]" />
      </Link>
      {navBlocks.map((block) => {
        const Icon = blockIcons[block.id];
        const href = block.soon ? null : blockHref(block.id, user.role);
        const label = t(block.railKey);
        const badge = block.id === "today" && inbox.counts.all > 0 ? inbox.counts.all : null;
        const body = (
          <>
            <Icon className={cn("size-5", blockIconColors[block.id])} strokeWidth={1.75} />
            <span className="max-w-full truncate px-0.5">{label}</span>
            {badge ? (
              <span className="absolute top-1 right-2.5 grid h-[15px] min-w-[15px] place-items-center rounded-full bg-cham px-1 text-[9px] font-semibold text-white tabular-nums">
                {badge}
              </span>
            ) : null}
          </>
        );
        if (!href) {
          return (
            <span
              key={block.id}
              aria-disabled
              title={t("shell.blockSoon", { block: t(block.titleKey) })}
              className={cn(railItemClass, "cursor-default opacity-55")}
            >
              {body}
            </span>
          );
        }
        const on = active === block.id;
        return (
          <Link
            key={block.id}
            to={href}
            title={t(block.titleKey)}
            aria-current={on ? "page" : undefined}
            className={cn(
              railItemClass,
              on ? "border-border bg-sidebar-active font-semibold text-foreground shadow-e1" : "hover:bg-sidebar-accent hover:text-foreground",
            )}
          >
            {body}
          </Link>
        );
      })}
      <div className="mt-auto flex flex-col items-center gap-2">
        <button type="button" onClick={onOpenSearch} aria-label={t("shell.search")} title={`${t("shell.search")} (/)`} className={cn(railItemClass, "cursor-pointer hover:bg-sidebar-accent hover:text-foreground")}>
          <Search className="size-5" strokeWidth={1.5} />
        </button>
        <UserMenu size={30} side="right" />
      </div>
    </nav>
  );
}
