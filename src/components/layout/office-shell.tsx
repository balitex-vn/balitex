"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronRight, LogOut, Menu, Search, Smartphone, X } from "lucide-react";
import { DemoBanner } from "@/components/shared/demo-banner";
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
import { Input } from "@/components/ui/input";
import { filterNav, groupOfficeNav, officeNav } from "@/lib/auth/navigation";
import { navIcons } from "@/lib/auth/nav-meta";
import { roles } from "@/lib/auth/permissions";
import type { MessageKey } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";
import { demoUsers, useAuthStore, type AuthUser } from "@/stores/auth-store";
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

export function OfficeShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const authReady = useAuthStore((s) => s.hasHydrated);
  const setUser = useAuthStore((s) => s.setUser);
  const setRole = useAuthStore((s) => s.setRole);
  const { t } = useI18n();
  const [mobileNav, setMobileNav] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!authReady) return;
    if (!user) router.replace("/login");
    else if (user.role === "employee") router.replace("/mobile/clock");
  }, [authReady, user, router]);

  const nav = useMemo(() => (user ? filterNav(officeNav, user.role) : []), [user]);

  const groupedNav = useMemo(() => {
    const query = search.trim().toLowerCase();
    return groupOfficeNav(nav)
      .map((group) => ({
        id: group.id,
        label: t(group.labelKey),
        items: group.items
          .map((item) => ({ ...item, title: t(item.titleKey) }))
          .filter((item) => !query || item.title.toLowerCase().includes(query)),
      }))
      .filter((group) => group.items.length > 0);
  }, [nav, search, t]);

  const pageTitle = useMemo(() => {
    const item = officeNav.find((entry) => pathname === entry.href || pathname.startsWith(`${entry.href}/`));
    return item ? t(item.titleKey) : t("brand.product");
  }, [pathname, t]);

  if (!authReady || !user) return <div className="hidden">{children}</div>;

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <>
      {groupedNav.map((group) => (
        <div key={group.id} className="mb-5 last:mb-0">
          <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-sidebar-muted">
            {group.label}
          </p>
          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const Icon = navIcons[item.href];
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors",
                    active
                      ? "bg-sidebar-active text-white"
                      : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                  )}
                >
                  {Icon ? (
                    <Icon
                      className={cn("h-4 w-4 shrink-0", active ? "text-white" : "text-sidebar-muted")}
                      strokeWidth={1.75}
                    />
                  ) : null}
                  <span className="truncate">{item.title}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <DemoBanner />
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-[248px] shrink-0 flex-col bg-sidebar text-sidebar-foreground md:flex">
          <div className="px-5 pb-4 pt-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-sm font-semibold text-sidebar">
                B
              </div>
              <div className="min-w-0">
                <p className="text-[15px] font-semibold tracking-tight text-white">{t("brand.product")}</p>
                <p className="truncate text-xs text-sidebar-muted">{t("brand.hr")}</p>
              </div>
            </div>
          </div>

          <div className="px-3">
            <Button
              type="button"
              variant="secondary"
              className="h-9 w-full justify-start border-0 bg-white/5 text-[13px] font-medium text-sidebar-foreground shadow-none hover:bg-white/10"
              asChild
            >
              <Link href="/mobile/clock" className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-sidebar-muted" />
                {t("common.phoneMode")}
              </Link>
            </Button>
          </div>

          <div className="px-3 pt-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-sidebar-muted" />
              <Input
                placeholder={t("common.searchMenu")}
                className="h-9 border-white/10 bg-white/5 pl-9 text-[13px] text-sidebar-foreground shadow-none placeholder:text-sidebar-muted focus-visible:ring-white/20"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          <nav className="mt-4 flex flex-1 flex-col overflow-y-auto px-3 py-1">
            <NavLinks />
          </nav>
          <div className="px-5 py-4">
            <p className="text-[11px] text-sidebar-muted">{t("brand.product")}</p>
            <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-sidebar-muted/80">
              {t("common.prototype")}
            </p>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b border-border/80 bg-card/85 backdrop-blur-xl">
            <div className="flex items-center gap-3 px-4 py-3 md:px-8">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setMobileNav(true)}
                aria-label={t("common.openMenu")}
              >
                <Menu className="h-5 w-5" />
              </Button>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">{t("brand.product")}</span>
                  <span className="mx-2 text-border">/</span>
                  {pageTitle}
                </p>
              </div>

              <LocaleSwitcher />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex max-w-[240px] items-center gap-2 rounded-full border border-border bg-background py-1 pl-1 pr-2 text-left transition hover:bg-muted/60"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">{getInitialsFromName(user.name)}</AvatarFallback>
                    </Avatar>
                    <span className="hidden min-w-0 sm:block">
                      <span className="block truncate text-sm font-medium leading-tight">{user.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{t(roleKey(user.role))}</span>
                    </span>
                    <ChevronDown className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuLabel className="font-normal">
                    <p className="font-semibold">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                    <Badge variant="secondary" className="mt-2">
                      {t(roleKey(user.role))}
                    </Badge>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">{t("common.switchRole")}</p>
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
                    <LogOut className="mr-2 h-4 w-4" />
                    {t("common.signOut")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
            <div className="mx-auto max-w-[1280px]">{children}</div>
          </main>
        </div>
      </div>

      {mobileNav ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/50"
            aria-label={t("common.close")}
            onClick={() => setMobileNav(false)}
          />
          <aside className="absolute left-0 top-0 flex h-full w-[min(100%,300px)] flex-col bg-sidebar text-sidebar-foreground shadow-2xl">
            <div className="flex items-center justify-between px-4 py-4">
              <span className="font-semibold text-white">{t("common.menu")}</span>
              <Button type="button" variant="ghost" size="icon" className="text-white" onClick={() => setMobileNav(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="px-3">
              <Input
                placeholder={t("common.searchMenu")}
                className="h-9 border-white/10 bg-white/5 text-sidebar-foreground"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <nav className="mt-3 flex flex-1 flex-col overflow-y-auto px-3">
              <NavLinks onNavigate={() => setMobileNav(false)} />
            </nav>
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
    <div className="grid gap-3 sm:grid-cols-2">
      {demoUsers.map((account) => (
        <button
          key={account.id}
          type="button"
          onClick={() => onPick(account)}
          className="group flex items-start gap-3 rounded-2xl border border-border bg-card p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Avatar className="h-10 w-10">
            <AvatarFallback>{getInitialsFromName(account.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-foreground">{account.name}</p>
            <p className="text-sm text-muted-foreground">{t(roleKey(account.role))}</p>
            <p className="mt-1 truncate text-xs text-muted-foreground">{account.email}</p>
          </div>
          <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition group-hover:opacity-100" />
        </button>
      ))}
    </div>
  );
}
