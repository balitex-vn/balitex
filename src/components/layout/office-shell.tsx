"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Bell, ChevronRight, ChevronsUpDown, LogOut, Menu, Moon, PanelLeft, Search, Sun, X } from "lucide-react";
import { CommandMenu } from "@/components/layout/command-menu";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { filterNav, groupOfficeNav, officeNav } from "@/lib/auth/navigation";
import { navIcons } from "@/lib/auth/nav-meta";
import { roles } from "@/lib/auth/permissions";
import type { MessageKey } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";
import { demoUsers, useAuthStore, type AuthUser } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import type { Role } from "@/lib/schemas/common";

function getInitialsFromName(name: string) {
  return name
    .split(" ")
    .slice(-2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function roleKey(role: Role): MessageKey {
  return `role.${role}` as MessageKey;
}

const notices = ["shell.noticeLeave", "shell.noticeAttendance"] as const;

export function OfficeShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const authReady = useAuthStore((s) => s.hasHydrated);
  const setUser = useAuthStore((s) => s.setUser);
  const setRole = useAuthStore((s) => s.setRole);
  const { t } = useI18n();
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const [mobileNav, setMobileNav] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [unread, setUnread] = useState<number>(notices.length);
  const [shortcut, setShortcut] = useState("Ctrl K");

  useEffect(() => {
    if (!authReady) return;
    if (!user) router.replace("/login");
    else if (user.role === "employee") router.replace("/mobile/clock");
  }, [authReady, user, router]);

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setShortcut("⌘K");
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const nav = useMemo(() => (user ? filterNav(officeNav, user.role) : []), [user]);

  const groupedNav = useMemo(() => {
    return groupOfficeNav(nav).map((group) => ({
      id: group.id,
      label: t(group.labelKey),
      items: group.items.map((item) => ({ ...item, title: t(item.titleKey) })),
    }));
  }, [nav, t]);

  const commandItems = useMemo(
    () => groupedNav.flatMap((group) => group.items.map((item) => ({ href: item.href, title: item.title, group: group.label }))),
    [groupedNav],
  );

  const pageTitle = useMemo(() => {
    const item = officeNav.find((entry) => pathname === entry.href || pathname.startsWith(`${entry.href}/`));
    return item ? t(item.titleKey) : t("brand.product");
  }, [pathname, t]);

  useEffect(() => {
    setCommandOpen(false);
  }, [pathname]);

  if (!authReady || !user) return <div className="hidden">{children}</div>;

  const NavLinks = ({ onNavigate, iconOnly }: { onNavigate?: () => void; iconOnly?: boolean }) => (
    <>
      {groupedNav.map((group) => (
        <div key={group.id} className="mb-3 last:mb-0">
          {iconOnly ? null : (
            <p className="mb-1 px-2 text-xs font-medium text-sidebar-muted">{group.label}</p>
          )}
          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const Icon = navIcons[item.href];
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.title}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium transition-colors",
                    iconOnly && "justify-center px-0",
                    active
                      ? "bg-sidebar-active text-sidebar-foreground"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                  )}
                >
                  {Icon ? (
                    <Icon className="size-4 shrink-0 text-sidebar-muted" strokeWidth={1.75} />
                  ) : null}
                  {iconOnly ? null : <span className="truncate">{item.title}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );

  const UserMenu = ({ compact }: { compact?: boolean }) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex w-full items-center gap-2 rounded-md px-2 py-2 text-left hover:bg-sidebar-accent",
            compact && "justify-center px-0",
          )}
        >
          <Avatar className="size-8">
            <AvatarFallback className="bg-primary text-[11px] text-primary-foreground">
              {getInitialsFromName(user.name)}
            </AvatarFallback>
          </Avatar>
          {compact ? null : (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium leading-tight">{user.name}</span>
                <span className="block truncate text-xs text-sidebar-muted">{user.email}</span>
              </span>
              <ChevronsUpDown className="size-4 shrink-0 text-sidebar-muted" />
            </>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <p className="text-sm font-semibold">{user.name}</p>
          <p className="text-xs text-muted-foreground">{user.email}</p>
          <Badge variant="secondary" className="mt-1.5">
            {t(roleKey(user.role))}
          </Badge>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <p className="px-2 py-1 text-xs font-medium text-muted-foreground">{t("common.switchRole")}</p>
        {roles.map((role) => (
          <DropdownMenuItem key={role} onClick={() => setRole(role)}>
            {t(roleKey(role))}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onClick={() => {
            setUser(null);
            router.push("/login");
          }}
        >
          <LogOut className="mr-2 size-3.5" />
          {t("common.signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex",
          collapsed ? "w-16" : "w-64",
        )}
      >
        <div className={cn("flex items-center gap-2 px-3 py-3", collapsed && "justify-center px-2")}>
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-sidebar-border bg-card text-xs font-semibold">
            B
          </div>
          {collapsed ? null : (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-none">{t("brand.product")}</p>
              <p className="mt-1 truncate text-[11px] text-sidebar-muted">{t("brand.stack")}</p>
            </div>
          )}
        </div>
        <nav className="flex flex-1 flex-col overflow-y-auto px-2 pb-2">
          <NavLinks iconOnly={collapsed} />
        </nav>
        <div className="border-t border-sidebar-border p-2">
          <UserMenu compact={collapsed} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-background px-3 md:px-4">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 md:hidden"
            onClick={() => setMobileNav(true)}
            aria-label={t("common.openMenu")}
          >
            <Menu className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="hidden size-8 md:inline-flex"
            onClick={toggleSidebar}
            aria-label={t("shell.collapse")}
          >
            <PanelLeft className="size-4" />
          </Button>
          <h1 className="min-w-0 flex-1 truncate text-sm font-medium">{pageTitle}</h1>

          <Button
            type="button"
            variant="outline"
            className="hidden h-8 gap-2 px-2.5 text-muted-foreground sm:inline-flex"
            onClick={() => setCommandOpen(true)}
          >
            <span className="text-xs">{t("shell.search")}</span>
            <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
              {shortcut}
            </kbd>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 sm:hidden"
            onClick={() => setCommandOpen(true)}
            aria-label={t("shell.search")}
          >
            <Search className="size-4" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" size="icon" className="relative size-8" aria-label={t("shell.notifications")}>
                <Bell className="size-4" />
                {unread > 0 ? (
                  <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-medium text-white">
                    {unread}
                  </span>
                ) : null}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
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
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="inline-flex items-center rounded-full border p-0.5" role="group" aria-label={t("shell.theme")}>
            <button
              type="button"
              aria-label={t("shell.themeLight")}
              aria-pressed={theme === "light"}
              onClick={() => setTheme("light")}
              className={cn(
                "flex size-6 items-center justify-center rounded-full",
                theme === "light" ? "bg-foreground text-background" : "text-muted-foreground",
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
                "flex size-6 items-center justify-center rounded-full",
                theme === "dark" ? "bg-foreground text-background" : "text-muted-foreground",
              )}
            >
              <Moon className="size-3.5" />
            </button>
          </div>
          <LocaleSwitcher />
        </header>

        <main className="flex-1 px-4 py-4 md:px-6 md:py-5">{children}</main>
      </div>

      <CommandMenu open={commandOpen} onOpenChange={setCommandOpen} items={commandItems} />

      {mobileNav ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label={t("common.close")}
            onClick={() => setMobileNav(false)}
          />
          <aside className="absolute left-0 top-0 flex h-full w-[min(100%,18rem)] flex-col border-r bg-sidebar text-sidebar-foreground shadow-elevated">
            <div className="flex items-center justify-between px-3 py-3">
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg border bg-card text-xs font-semibold">B</div>
                <div>
                  <p className="text-sm font-semibold leading-none">{t("brand.product")}</p>
                  <p className="mt-1 text-[11px] text-sidebar-muted">{t("brand.stack")}</p>
                </div>
              </div>
              <Button type="button" variant="ghost" size="icon" className="size-8" onClick={() => setMobileNav(false)}>
                <X className="size-4" />
              </Button>
            </div>
            <nav className="flex flex-1 flex-col overflow-y-auto px-2">
              <NavLinks onNavigate={() => setMobileNav(false)} />
            </nav>
            <div className="border-t p-2">
              <UserMenu />
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}

export function LoginForm() {
  const setUser = useAuthStore((s) => s.setUser);
  const router = useRouter();
  const { t } = useI18n();

  const onPick = (account: AuthUser) => {
    setUser(account);
    router.push(account.role === "employee" ? "/mobile/clock" : "/dashboard");
  };

  return (
    <div className="grid gap-2">
      {demoUsers.map((account) => (
        <button
          key={account.id}
          type="button"
          onClick={() => onPick(account)}
          className="group flex items-center gap-3 rounded-lg border bg-card px-3 py-3 text-left transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Avatar className="size-9">
            <AvatarFallback className="text-xs">{getInitialsFromName(account.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">{account.name}</p>
            <p className="text-xs text-muted-foreground">
              {t(roleKey(account.role))} · {account.email}
            </p>
          </div>
          <ChevronRight className="size-4 shrink-0 text-muted-foreground opacity-0 transition group-hover:opacity-100" />
        </button>
      ))}
    </div>
  );
}
