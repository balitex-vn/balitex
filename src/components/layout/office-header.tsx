"use client";

import { useMemo, useState } from "react";
import { Bell, Moon, Search, Sun } from "lucide-react";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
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
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { officeNav } from "@/lib/auth/navigation";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";
import { useLocation } from "react-router-dom";

const notices = ["shell.noticeLeave", "shell.noticeAttendance"] as const;

export function OfficeHeader({ onOpenSearch }: { onOpenSearch: () => void }) {
  const { pathname } = useLocation();
  const { t } = useI18n();
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const [unread, setUnread] = useState<number>(notices.length);
  const [shortcut] = useState(() =>
    typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K",
  );

  const pageTitle = useMemo(() => {
    const item = officeNav.find((entry) => pathname === entry.href || pathname.startsWith(`${entry.href}/`));
    return item ? t(item.titleKey) : t("brand.product");
  }, [pathname, t]);

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/70 bg-card/90 backdrop-blur-md transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-14">
      <div className="flex w-full items-center gap-2 px-3 sm:px-4 md:px-6">
        <SidebarTrigger className="-ml-0.5" />
        <Separator orientation="vertical" className="mr-1 hidden h-4 sm:block" />
        <Breadcrumb className="hidden min-w-0 sm:block">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbPage className="truncate text-[15px] font-semibold tracking-tight">{pageTitle}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className="min-w-0 flex-1 truncate text-[15px] font-semibold sm:hidden">{pageTitle}</h1>

        <div className="ml-auto flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="hidden h-9 w-60 justify-start gap-2 rounded-lg border-border bg-muted/80 text-muted-foreground sm:inline-flex"
            onClick={onOpenSearch}
          >
            <Search className="size-4 opacity-50" />
            <span className="flex-1 text-left text-[13px]">{t("shell.search")}</span>
            <kbd className="pointer-events-none rounded-md border bg-background px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
              {shortcut}
            </kbd>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="sm:hidden"
            onClick={onOpenSearch}
            aria-label={t("shell.search")}
          >
            <Search className="size-4" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" size="icon-sm" className="relative rounded-xl" aria-label={t("shell.notifications")}>
                <Bell className="size-4" />
                {unread > 0 ? (
                  <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-medium text-white">
                    {unread}
                  </span>
                ) : null}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 rounded-xl">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="flex items-center justify-between font-normal">
                  <span className="text-sm font-semibold">{t("shell.notifications")}</span>
                  {unread > 0 ? (
                    <span className="text-xs text-muted-foreground">{t("shell.unread", { count: unread })}</span>
                  ) : null}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {notices.map((key) => (
                  <DropdownMenuItem key={key} className="items-start whitespace-normal py-2">
                    <span className={cn("mt-1 size-1.5 shrink-0 rounded-full", unread > 0 ? "bg-destructive" : "bg-muted-foreground/40")} />
                    <span className="text-sm leading-5">{t(key)}</span>
                  </DropdownMenuItem>
                ))}
                {unread > 0 ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="justify-center text-xs" onClick={() => setUnread(0)}>
                      {t("shell.markRead")}
                    </DropdownMenuItem>
                  </>
                ) : null}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="inline-flex items-center rounded-xl border p-0.5" role="group" aria-label={t("shell.theme")}>
            <button
              type="button"
              aria-label={t("shell.themeLight")}
              aria-pressed={theme === "light"}
              onClick={() => setTheme("light")}
              className={cn(
                "flex size-7 cursor-pointer items-center justify-center rounded-lg",
                theme === "light" ? "bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
            >
              <Sun className="size-3.5" />
            </button>
            <button
              type="button"
              aria-label={t("shell.themeDark")}
              aria-pressed={theme === "dark"}
              onClick={() => setTheme("dark")}
              className={cn(
                "flex size-7 cursor-pointer items-center justify-center rounded-lg",
                theme === "dark" ? "bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
            >
              <Moon className="size-3.5" />
            </button>
          </div>
          <LocaleSwitcher />
        </div>
      </div>
    </header>
  );
}
