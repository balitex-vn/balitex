"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { CommandMenu } from "@/components/layout/command-menu";
import { OfficeHeader } from "@/components/layout/office-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { authenticate, PROTOTYPE_LOGIN_USERNAME, PROTOTYPE_PASSWORD } from "@/lib/auth/login";
import { filterNav, groupOfficeNav, officeNav } from "@/lib/auth/navigation";
import { useI18n } from "@/lib/i18n/use-i18n";
import { useAuthStore } from "@/stores/auth-store";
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

  const [pathForCommand, setPathForCommand] = useState(pathname);
  if (pathForCommand !== pathname) {
    setPathForCommand(pathname);
    if (commandOpen) setCommandOpen(false);
  }

  if (!authReady || !user) return <div className="hidden">{children}</div>;

  return (
    <SidebarProvider
      className="h-svh overflow-hidden"
      open={!sidebarCollapsed}
      onOpenChange={(open) => setSidebarCollapsed(!open)}
    >
      <AppSidebar variant="inset" />
      <SidebarInset className="min-h-0 min-w-0 overflow-hidden bg-background">
        <OfficeHeader onOpenSearch={() => setCommandOpen(true)} />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-hidden p-4 sm:p-5 md:p-6 md:pt-5">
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
  const [username, setUsername] = useState(PROTOTYPE_LOGIN_USERNAME);
  const [password, setPassword] = useState(PROTOTYPE_PASSWORD);
  const [error, setError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(false);
    setSubmitting(true);

    const account = await authenticate(username, password);
    if (!account) {
      setError(true);
      setSubmitting(false);
      return;
    }

    setUser(account);
    router.push("/dashboard");
  };

  return (
    <form className="grid gap-4" onSubmit={onSubmit}>
      <div className="grid gap-2">
        <Label htmlFor="login-username">{t("login.username")}</Label>
        <Input
          id="login-username"
          name="username"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder={t("login.usernamePlaceholder")}
          className="h-11 rounded-xl"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="login-password">{t("login.password")}</Label>
        <Input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t("login.passwordPlaceholder")}
          className="h-11 rounded-xl"
        />
      </div>
      {error ? <p className="text-sm text-destructive">{t("login.error")}</p> : null}
      <p className="text-xs text-muted-foreground">{t("login.hint")}</p>
      <Button type="submit" className="mt-1 h-11 w-full rounded-xl bg-brand-gradient text-[15px] font-semibold shadow-soft hover:opacity-95" disabled={submitting}>
        {submitting ? t("login.submitting") : t("login.submit")}
      </Button>
    </form>
  );
}