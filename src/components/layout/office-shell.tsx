"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronRight, LogOut, Menu, X } from "lucide-react";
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

  useEffect(() => {
    if (!authReady) return;
    if (!user) router.replace("/login");
    else if (user.role === "employee") router.replace("/mobile/clock");
  }, [authReady, user, router]);

  const nav = useMemo(() => (user ? filterNav(officeNav, user.role) : []), [user]);

  const groupedNav = useMemo(() => {
    return groupOfficeNav(nav).map((group) => ({
      id: group.id,
      label: t(group.labelKey),
      items: group.items.map((item) => ({ ...item, title: t(item.titleKey) })),
    }));
  }, [nav, t]);

  const pageTitle = useMemo(() => {
    const item = officeNav.find((entry) => pathname === entry.href || pathname.startsWith(`${entry.href}/`));
    return item ? t(item.titleKey) : t("brand.product");
  }, [pathname, t]);

  if (!authReady || !user) return <div className="hidden">{children}</div>;

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <>
      {groupedNav.map((group) => (
        <div key={group.id} className="mb-4 last:mb-0">
          <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-sidebar-muted/70">
            {group.label}
          </p>
          <div className="flex flex-col gap-px">
            {group.items.map((item) => {
              const Icon = navIcons[item.href];
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] font-medium transition-colors",
                    active
                      ? "bg-sidebar-active text-white"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                  )}
                >
                  {Icon ? (
                    <Icon
                      className={cn("h-[15px] w-[15px] shrink-0", active ? "text-white/90" : "text-sidebar-muted")}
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
        {/* Sidebar */}
        <aside className="hidden w-[220px] shrink-0 flex-col border-r border-white/[0.06] bg-sidebar text-sidebar-foreground md:flex">
          <div className="flex items-center gap-2.5 px-4 py-4">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-white/90 text-xs font-bold text-sidebar">
              B
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold tracking-tight text-white leading-none">{t("brand.product")}</p>
              <p className="mt-0.5 truncate text-[11px] text-sidebar-muted">{t("brand.hr")}</p>
            </div>
          </div>

          <div className="mx-3 mb-3 h-px bg-white/[0.07]" />

          <nav className="flex flex-1 flex-col overflow-y-auto px-2 pb-2">
            <NavLinks />
          </nav>

          <div className="mx-3 mb-3 h-px bg-white/[0.07]" />
          <div className="px-4 pb-4">
            <p className="text-[11px] text-sidebar-muted/70">{t("brand.product")}</p>
            <p className="text-[10px] uppercase tracking-[0.12em] text-sidebar-muted/50">
              {t("common.prototype")}
            </p>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top header */}
          <header className="sticky top-0 z-40 flex h-12 items-center gap-3 border-b border-border bg-card/90 px-4 backdrop-blur-md md:px-5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 md:hidden"
              onClick={() => setMobileNav(true)}
              aria-label={t("common.openMenu")}
            >
              <Menu className="h-4 w-4" />
            </Button>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] text-muted-foreground">
                <span className="font-medium text-foreground">{t("brand.product")}</span>
                <span className="mx-1.5 text-border">/</span>
                {pageTitle}
              </p>
            </div>

            <LocaleSwitcher />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex max-w-[220px] items-center gap-2 rounded-md border border-border bg-background px-2 py-1 text-left transition hover:bg-muted/60"
                >
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-[10px]">{getInitialsFromName(user.name)}</AvatarFallback>
                  </Avatar>
                  <span className="hidden min-w-0 sm:block">
                    <span className="block truncate text-[13px] font-medium leading-tight">{user.name}</span>
                  </span>
                  <ChevronDown className="hidden h-3.5 w-3.5 shrink-0 text-muted-foreground sm:block" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <p className="font-semibold text-sm">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                  <Badge variant="secondary" className="mt-1.5 text-xs">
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
                  <LogOut className="mr-2 h-3.5 w-3.5" />
                  {t("common.signOut")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>

          <main className="flex-1 px-4 py-5 md:px-6 md:py-6">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile nav overlay */}
      {mobileNav ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/60"
            aria-label={t("common.close")}
            onClick={() => setMobileNav(false)}
          />
          <aside className="absolute left-0 top-0 flex h-full w-[min(100%,280px)] flex-col bg-sidebar text-sidebar-foreground shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-white/90 text-xs font-bold text-sidebar">
                  B
                </div>
                <span className="text-sm font-semibold text-white">{t("brand.product")}</span>
              </div>
              <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-white" onClick={() => setMobileNav(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="mx-3 mb-2 h-px bg-white/[0.07]" />
            <nav className="flex flex-1 flex-col overflow-y-auto px-2">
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
