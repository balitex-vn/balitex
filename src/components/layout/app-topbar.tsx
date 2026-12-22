"use client";

import { createContext, useContext } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { Bell, ChevronRight, PanelLeft, Search } from "lucide-react";
import { inboxItemText } from "@/components/inbox/inbox-text";
import { useTodayInbox } from "@/components/inbox/today-inbox";
import { parseInboxView } from "@/components/layout/app-subnav";
import { InitialsAvatar, UserMenu } from "@/components/layout/user-menu";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { blockForPath, navBlocks, navItemForPath } from "@/lib/auth/navigation";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";

/* ---------- page actions slot (pages portal their actions into the topbar) ---------- */

const TopbarSlotContext = createContext<HTMLElement | null>(null);

export function TopbarSlotProvider({ node, children }: { node: HTMLElement | null; children: React.ReactNode }) {
  return <TopbarSlotContext.Provider value={node}>{children}</TopbarSlotContext.Provider>;
}

/** Render page-level actions in the shell topbar (desktop). Renders nothing until the slot is mounted. */
export function TopbarActions({ children }: { children: React.ReactNode }) {
  const node = useContext(TopbarSlotContext);
  return node ? createPortal(children, node) : null;
}

/* ---------- breadcrumb ---------- */

export function usePageCrumb() {
  const { pathname, search } = useLocation();
  const { t } = useI18n();
  const block = blockForPath(pathname);
  const item = navItemForPath(pathname);
  const blockMeta = navBlocks.find((b) => b.id === block);
  const view = block === "today" ? parseInboxView(new URLSearchParams(search).get("view")) : "all";
  return {
    block: block && block !== "today" && blockMeta ? t(blockMeta.titleKey) : null,
    page: view !== "all" ? t(`inbox.view.${view}` as const) : item ? t(item.titleKey) : t("brand.product"),
  };
}

/* ---------- notifications (from the today inbox) ---------- */

export function InboxBell({ className }: { className?: string }) {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const inbox = useTodayInbox();
  const actionable = inbox.items.filter((i) => i.group === "approvals" || i.group === "attendance" || i.group === "due");
  const count = inbox.counts.all;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon" className={cn("relative", className)} aria-label={t("shell.notifications")}>
          <Bell className="size-4" strokeWidth={1.75} />
          {count > 0 ? <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-cham" /> : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 rounded-xl">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center justify-between font-normal">
            <span className="text-[13px] font-semibold text-foreground">{t("nav.inbox")}</span>
            {count > 0 ? <span className="text-xs text-muted-foreground tabular-nums">{count}</span> : null}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {inbox.source && actionable.length ? (
            actionable.slice(0, 6).map((item) => {
              const text = inboxItemText(item, inbox.source!, t, locale);
              return (
                <DropdownMenuItem
                  key={item.id}
                  className="items-start gap-2.5 py-2 whitespace-normal"
                  onClick={() => navigate(`/dashboard?item=${encodeURIComponent(item.id)}`)}
                >
                  {item.kind === "leave" || item.kind === "probation" || item.kind === "absent" ? (
                    <InitialsAvatar name={text.lead} size={24} />
                  ) : (
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-warning" />
                  )}
                  <span className="min-w-0 text-[13px] leading-5">
                    <b className="font-semibold">{text.lead}</b> <span className="text-ink-soft">{text.rest}</span>
                    <span className="block truncate text-xs text-muted-foreground">{text.meta}</span>
                  </span>
                </DropdownMenuItem>
              );
            })
          ) : (
            <div className="px-2 py-3 text-[13px] text-muted-foreground">{t("inbox.empty.body")}</div>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* ---------- topbar ---------- */

export function AppTopbar({
  onOpenSearch,
  onSlot,
  className,
}: {
  onOpenSearch: () => void;
  onSlot: (node: HTMLElement | null) => void;
  className?: string;
}) {
  const { t } = useI18n();
  const crumb = usePageCrumb();
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);

  return (
    <header className={cn("h-[52px] shrink-0 items-center gap-2.5 border-b border-border bg-card px-5", className)}>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="-ml-2 hidden text-muted-foreground xl:inline-flex"
        onClick={toggleSidebar}
        aria-label={t("shell.collapseSubnav")}
      >
        <PanelLeft className="size-4" strokeWidth={1.75} />
      </Button>
      <nav aria-label={t("shell.breadcrumb")} className="flex min-w-0 items-center gap-1.5 font-medium text-muted-foreground">
        {crumb.block ? (
          <>
            <span className="truncate">{crumb.block}</span>
            <ChevronRight className="size-3.5 shrink-0 text-faint" />
          </>
        ) : null}
        <b className="truncate font-semibold text-foreground">{crumb.page}</b>
      </nav>
      <span className="flex-1" />
      <div ref={onSlot} className="flex items-center gap-2 empty:hidden" />
      <Button type="button" variant="ghost" size="icon" className="xl:hidden" onClick={onOpenSearch} aria-label={t("shell.search")}>
        <Search className="size-4" strokeWidth={1.75} />
      </Button>
      <InboxBell />
    </header>
  );
}

/** Phone header (< md): avatar menu, page title, search, notifications. */
export function MobileHeader({ onOpenSearch, className, showTitle }: { onOpenSearch: () => void; className?: string; showTitle: boolean }) {
  const { t } = useI18n();
  const crumb = usePageCrumb();
  return (
    <header className={cn("shrink-0 items-center gap-2.5 px-4 pt-3.5 pb-1.5", className)}>
      <UserMenu size={32} side="bottom" />
      {showTitle ? <span className="min-w-0 truncate text-[15px] font-semibold">{crumb.page}</span> : null}
      <span className="flex-1" />
      <Button type="button" variant="ghost" size="icon" onClick={onOpenSearch} aria-label={t("shell.search")}>
        <Search className="size-[18px]" strokeWidth={1.75} />
      </Button>
      <InboxBell />
    </header>
  );
}


