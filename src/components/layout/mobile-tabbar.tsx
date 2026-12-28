"use client";

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Box, Inbox, KeyRound, LogOut, Menu, Users } from "lucide-react";
import { ChangePasswordDialog } from "@/components/auth/change-password-dialog";
import { useTodayInbox } from "@/components/inbox/today-inbox";
import { ThemeSegment } from "@/components/layout/user-menu";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { blockIcons, navIcons } from "@/lib/auth/nav-meta";
import { blockForPath, blockItems, navBlocks } from "@/lib/auth/navigation";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

const tabClass =
  "relative flex flex-col items-center gap-[3px] text-[10.5px] font-medium text-faint outline-none focus-visible:text-foreground [&_svg]:size-5";

/** Phone bottom tab bar (Concept 1): Hôm nay · Nhân sự · Vật tư · Thêm. */
export function MobileTabbar({ className }: { className?: string }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const { t } = useI18n();
  const inbox = useTodayInbox();
  const [moreOpen, setMoreOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  if (!user) return null;
  const block = blockForPath(pathname);
  const canToday = blockItems("today", user.role).some((i) => !i.soon);
  const canPeople = blockItems("people", user.role).some((i) => !i.soon);
  const onMore = block !== "today" && block !== "people";

  return (
    <>
      <nav
        aria-label={t("nav.ariaMain")}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 grid h-[78px] grid-cols-4 border-t border-border bg-card/92 px-2 pt-2 pb-[22px] backdrop-blur-md",
          className,
        )}
      >
        {canToday ? (
          <Link to="/dashboard" aria-current={block === "today" ? "page" : undefined} className={cn(tabClass, block === "today" && "text-foreground")}>
            <Inbox strokeWidth={1.6} />
            {t("block.today")}
            {inbox.counts.all > 0 ? (
              <span className="absolute -top-1 left-[calc(50%+6px)] rounded-full bg-cham px-[5px] text-[9.5px] leading-[15px] text-white tabular-nums">
                {inbox.counts.all}
              </span>
            ) : null}
          </Link>
        ) : (
          <span className={cn(tabClass, "opacity-50")}>
            <Inbox strokeWidth={1.6} />
            {t("block.today")}
          </span>
        )}
        {canPeople ? (
          <Link to="/hr" aria-current={block === "people" ? "page" : undefined} className={cn(tabClass, block === "people" && "text-foreground")}>
            <Users strokeWidth={1.6} />
            {t("shell.tabPeople")}
          </Link>
        ) : (
          <span className={cn(tabClass, "opacity-50")}>
            <Users strokeWidth={1.6} />
            {t("shell.tabPeople")}
          </span>
        )}
        <span aria-disabled title={t("shell.blockSoon", { block: t("block.stock") })} className={cn(tabClass, "opacity-50")}>
          <Box strokeWidth={1.6} />
          {t("block.stockShort")}
        </span>
        <button type="button" onClick={() => setMoreOpen(true)} className={cn(tabClass, "cursor-pointer", onMore && "text-foreground")}>
          <Menu strokeWidth={1.6} />
          {t("shell.more")}
        </button>
      </nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom" className="max-h-[80svh] gap-0 overflow-y-auto rounded-t-2xl pb-6">
          <SheetHeader className="pb-2">
            <SheetTitle className="font-serif text-xl font-medium">{t("shell.more")}</SheetTitle>
          </SheetHeader>
          <div className="flex flex-col gap-1 px-4">
            {navBlocks.map((b) => {
              const items = blockItems(b.id, user.role);
              const BlockIcon = blockIcons[b.id];
              return (
                <div key={b.id} className="border-t border-line-subtle py-2 first:border-0">
                  <div className="flex items-center gap-2 py-1 text-[11.5px] font-semibold tracking-[0.02em] text-faint uppercase">
                    <BlockIcon className="size-3.5" />
                    {t(b.titleKey)}
                    {b.soon || !items.length ? <span className="ml-auto font-medium normal-case">{t("shell.soon")}</span> : null}
                  </div>
                  {items.map((item) => {
                    const Icon = navIcons[item.href];
                    return item.soon ? (
                      <div key={item.href} className="flex h-10 items-center gap-3 px-1 text-[14px] text-faint">
                        {Icon ? <Icon className="size-4" /> : null}
                        {t(item.titleKey)}
                        <span className="ml-auto text-xs">{t("shell.soon")}</span>
                      </div>
                    ) : (
                      <button
                        key={item.href}
                        type="button"
                        onClick={() => {
                          setMoreOpen(false);
                          navigate(item.href);
                        }}
                        className="flex h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-1 text-left text-[14px] font-medium hover:bg-sunk"
                      >
                        {Icon ? <Icon className="size-4 text-muted-foreground" /> : null}
                        {t(item.titleKey)}
                      </button>
                    );
                  })}
                </div>
              );
            })}
            <div className="flex items-center justify-between gap-2 border-t border-line-subtle pt-3">
              <ThemeSegment />
              <LocaleSwitcher />
            </div>
            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                setPasswordOpen(true);
              }}
              className="mt-2 flex h-10 cursor-pointer items-center gap-3 rounded-lg px-1 text-[14px] font-medium text-foreground hover:bg-sunk"
            >
              <KeyRound className="size-4" />
              {t("users.changePassword.action")}
            </button>
            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                setUser(null);
                navigate("/login");
              }}
              className="flex h-10 cursor-pointer items-center gap-3 rounded-lg px-1 text-[14px] font-medium text-destructive hover:bg-destructive-soft"
            >
              <LogOut className="size-4" />
              {t("common.signOut")}
            </button>
          </div>
        </SheetContent>
      </Sheet>
      <ChangePasswordDialog open={passwordOpen} onOpenChange={setPasswordOpen} />
    </>
  );
}
