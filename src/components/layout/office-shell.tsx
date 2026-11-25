"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { AppSidebar, getInitialsFromName, roleKey } from "@/components/layout/app-sidebar";
import { CommandMenu } from "@/components/layout/command-menu";
import { OfficeHeader } from "@/components/layout/office-header";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { filterNav, groupOfficeNav, officeNav } from "@/lib/auth/navigation";
import { useI18n } from "@/lib/i18n/use-i18n";
import { demoUsers, useAuthStore, type AuthUser } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";

export function OfficeShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const authReady = useAuthStore((s) => s.hasHydrated);
  const sidebarCollapsed = useUiStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = useUiStore((s) => s.setSidebarCollapsed);
  const { t } = useI18n();
  const [commandOpen, setCommandOpen] = useState(false);
  const autoCollapsed = useRef(false);

  useEffect(() => {
    if (!authReady) return;
    if (!user) router.replace("/login");
    else if (user.role === "employee") router.replace("/mobile/clock");
  }, [authReady, user, router]);

  // Auto-collapse sidebar on small screens, expand on large screens
  useEffect(() => {
    if (typeof window === "undefined") return;

    const mql = window.matchMedia("(min-width: 1024px)");

    // On first mount, only override if the user hasn't previously set a preference
    if (!autoCollapsed.current) {
      autoCollapsed.current = true;
      if (!mql.matches) setSidebarCollapsed(true);
    }

    // Listen for viewport crossing the 1024px boundary
    const handler = (e: MediaQueryListEvent) => {
      setSidebarCollapsed(!e.matches);
    };
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [setSidebarCollapsed]);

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

  const commandItems = useMemo(() => {
    if (!user) return [];
    const nav = filterNav(officeNav, user.role);
    return groupOfficeNav(nav).flatMap((group) =>
      group.items.map((item) => ({
        href: item.href,
        title: t(item.titleKey),
        group: t(group.labelKey),
      })),
    );
  }, [user, t]);

  useEffect(() => {
    setCommandOpen(false);
  }, [pathname]);

  if (!authReady || !user) return <div className="hidden">{children}</div>;

  return (
    <SidebarProvider
      className="h-svh overflow-hidden"
      open={!sidebarCollapsed}
      onOpenChange={(open) => setSidebarCollapsed(!open)}
    >
      <AppSidebar variant="inset" />
      <SidebarInset className="min-h-0 overflow-hidden">
        <OfficeHeader onOpenSearch={() => setCommandOpen(true)} />
        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden p-2 pt-1.5 sm:p-3 sm:pt-2 md:p-4 md:pt-2.5">
          {children}
        </div>
      </SidebarInset>
      <CommandMenu open={commandOpen} onOpenChange={setCommandOpen} items={commandItems} />
    </SidebarProvider>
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