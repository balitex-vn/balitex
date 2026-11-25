"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  ChevronDown,
  ChevronRight,
  Factory,
  LogOut,
  Menu,
  Search,
  Smartphone,
  X,
} from "lucide-react";
import { DemoBanner } from "@/components/shared/demo-banner";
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
import { roleLabels } from "@/lib/auth/permissions";
import { cn } from "@/lib/utils";
import { demoUsers, useAuthStore, type AuthUser } from "@/stores/auth-store";
import type { Role } from "@/lib/schemas/common";

function getInitialsFromName(name: string) {
  return name
    .split(" ")
    .slice(-2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

function breadcrumbForPath(pathname: string) {
  const item = officeNav.find((n) => pathname === n.href || pathname.startsWith(n.href + "/"));
  return item?.title ?? "Balitex";
}

export function OfficeShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const setRole = useAuthStore((s) => s.setRole);
  const [mobileNav, setMobileNav] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!user) router.replace("/login");
  }, [user, router]);

  const nav = useMemo(() => (user ? filterNav(officeNav, user.role) : []), [user]);

  const groupedNav = useMemo(() => {
    const filtered = search.trim()
      ? nav.filter((n) => n.title.toLowerCase().includes(search.toLowerCase()))
      : nav;
    return groupOfficeNav(filtered);
  }, [nav, search]);

  if (!user) return null;

  const pageTitle = breadcrumbForPath(pathname);

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
  <>
    {groupedNav.map((group) => (
      <div key={group.id} className="mb-4 last:mb-0">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-sidebar-muted">
          {group.label}
        </p>
        <div className="flex flex-col gap-0.5">
          {group.items.map((item) => {
            const Icon = navIcons[item.href];
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-all",
                  active
                    ? "bg-sidebar-active text-white shadow-sm"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                )}
              >
                {active ? (
                  <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
                ) : null}
                {Icon ? (
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      active ? "text-blue-200" : "text-sidebar-muted group-hover:text-sidebar-foreground",
                    )}
                  />
                ) : null}
                <span className="truncate">{item.title}</span>
                {active ? <ChevronRight className="ml-auto h-3.5 w-3.5 opacity-60" /> : null}
              </Link>
            );
          })}
        </div>
      </div>
    ))}
  </>
);

  return (
    <>
      <DemoBanner />
      <div className="flex min-h-screen">
        <aside className="hidden w-[272px] shrink-0 flex-col border-r border-white/[0.06] bg-sidebar text-sidebar-foreground md:flex">
          <div className="border-b border-white/[0.06] px-5 py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-lg shadow-blue-900/40 ring-1 ring-white/10">
                <Factory className="h-5 w-5 text-primary-foreground" />
              </div>
              <div className="min-w-0">
                <p className="text-lg font-bold tracking-tight text-white">Balitex</p>
                <p className="truncate text-xs text-sidebar-muted">ERP sản xuất may</p>
              </div>
            </div>
          </div>

          <Button
            type="button"
            variant="secondary"
            className="mx-4 mt-4 h-9 border border-white/10 bg-white/[0.07] text-[13px] text-sidebar-foreground shadow-none hover:bg-white/12"
            asChild
          >
            <Link href="/mobile/production" className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-blue-300" />
              Chế độ xưởng
            </Link>
          </Button>

          <div className="px-4 pt-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-sidebar-muted" />
              <Input
                placeholder="Lọc menu…"
                className="h-9 border-white/10 bg-white/[0.05] pl-9 text-[13px] text-sidebar-foreground placeholder:text-sidebar-muted focus-visible:ring-blue-500/40"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <nav className="mt-3 flex flex-1 flex-col overflow-y-auto px-3 py-2">
            <NavLinks />
          </nav>
          <SidebarFooter />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b border-border/80 bg-card/90 backdrop-blur-xl">
            <div className="flex flex-wrap items-center gap-3 px-4 py-3 md:px-8">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setMobileNav(true)}
                aria-label="Mở menu"
              >
                <Menu className="h-5 w-5" />
              </Button>

              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Balitex Manufacturing
                </p>
                <p className="truncate text-lg font-semibold tracking-tight text-foreground">{pageTitle}</p>
              </div>

              <div className="ml-auto flex items-center gap-2">
                <Button type="button" variant="outline" size="icon" className="relative rounded-lg" aria-label="Thông báo">
                  <Bell className="h-4 w-4" />
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-card" />
                </Button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="flex max-w-[220px] items-center gap-2 rounded-xl border border-border/80 bg-background px-2 py-1.5 text-left shadow-sm transition hover:bg-muted/40"
                    >
                      <Avatar className="h-9 w-9 ring-2 ring-primary/10">
                        <AvatarFallback>{getInitialsFromName(user.name)}</AvatarFallback>
                      </Avatar>
                      <UserBlock name={user.name} role={roleLabels[user.role]} />
                      <ChevronDown className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-64">
                    <DropdownMenuLabel className="font-normal">
                      <p className="font-semibold">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                      <Badge variant="secondary" className="mt-2">
                        {roleLabels[user.role]}
                      </Badge>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">Đổi vai trò demo</p>
                    {(Object.keys(roleLabels) as Role[]).map((r) => (
                      <DropdownMenuItem key={r} onClick={() => setRole(r)}>
                        {roleLabels[r]}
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
                      Đăng xuất
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
            <div className="mx-auto max-w-[1440px]">{children}</div>
          </main>
        </div>
      </div>

      {mobileNav ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setMobileNav(false)} />
          <aside className="absolute left-0 top-0 flex h-full w-[min(100%,300px)] flex-col bg-sidebar text-sidebar-foreground shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
              <span className="font-bold text-white">Menu</span>
              <Button type="button" variant="ghost" size="icon" onClick={() => setMobileNav(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="px-3 pt-3">
              <Input
                placeholder="Lọc menu…"
                className="h-9 border-white/10 bg-white/5 text-sidebar-foreground"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <nav className="flex flex-1 flex-col overflow-y-auto p-3">
              <NavLinks onNavigate={() => setMobileNav(false)} />
            </nav>
          </aside>
        </div>
      ) : null}
    </>
  );
}

function SidebarFooter() {
  return (
    <div className="border-t border-white/[0.06] p-4">
      <p className="text-[11px] text-sidebar-muted">Balitex Manufacturing Suite</p>
      <p className="mt-0.5 text-[10px] text-sidebar-muted/80">Phiên bản prototype · UAT</p>
    </div>
  );
}

function UserBlock({ name, role }: { name: string; role: string }) {
  return (
    <div className="hidden min-w-0 sm:block">
      <p className="truncate text-sm font-semibold leading-tight">{name}</p>
      <p className="truncate text-xs text-muted-foreground">{role}</p>
    </div>
  );
}

export function LoginForm() {
  const setUser = useAuthStore((s) => s.setUser);
  const router = useRouter();

  const onPick = (u: AuthUser) => {
    setUser(u);
    router.push(u.role === "line_leader" || u.role === "qc" ? "/mobile/production" : "/dashboard");
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {demoUsers.map((u) => (
        <button
          key={u.id}
          type="button"
          onClick={() => onPick(u)}
          className="group flex items-start gap-3 rounded-xl border border-border/70 bg-card p-4 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Avatar className="h-11 w-11 ring-2 ring-primary/10 transition group-hover:ring-primary/25">
            <AvatarFallback>{getInitialsFromName(u.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-foreground transition group-hover:text-primary">{u.name}</p>
            <p className="text-sm text-muted-foreground">{roleLabels[u.role]}</p>
            <p className="mt-1 truncate text-xs text-muted-foreground/80">{u.email}</p>
          </div>
          <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground/0 transition group-hover:text-primary/70" />
        </button>
      ))}
    </div>
  );
}