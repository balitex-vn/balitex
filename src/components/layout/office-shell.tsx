"use client";

import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { TodayInboxProvider } from "@/components/inbox/today-inbox";
import { AppRail } from "@/components/layout/app-rail";
import { AppSubnav } from "@/components/layout/app-subnav";
import { AppTopbar, MobileHeader, TopbarSlotProvider } from "@/components/layout/app-topbar";
import { CommandMenu } from "@/components/layout/command-menu";
import { MobileTabbar } from "@/components/layout/mobile-tabbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login } from "@/lib/auth/login";
import { blockForPath, filterNav, groupOfficeNav, officeNav, POST_LOGIN_HREF } from "@/lib/auth/navigation";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";

/** Routes that manage their own padding / scrolling inside the main sheet. */
const FULL_BLEED = new Set(["/dashboard"]);

function isTypingTarget(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
}

/**
 * Office layout — Concept 1 "Xưởng":
 * ≥1280px rail (68) · contextual sub-nav (236, collapsible) · main sheet; 768–1279 rail · main; <768 header + bottom tab bar.
 */
export function OfficeShell({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const authReady = useAuthStore((s) => s.authReady);
  const subnavCollapsed = useUiStore((s) => s.sidebarCollapsed);
  const { t } = useI18n();
  const [commandOpen, setCommandOpen] = useState(false);
  const [slot, setSlot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!authReady) return;
    if (!user) navigate("/login", { replace: true });
  }, [authReady, user, navigate]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((open) => !open);
        return;
      }
      if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey && !isTypingTarget(event.target)) {
        if (document.querySelector("[role=dialog]")) return;
        event.preventDefault();
        setCommandOpen(true);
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

  if (!authReady || !user) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
      </div>
    );
  }

  const block = blockForPath(pathname) ?? "today";
  const fullBleed = FULL_BLEED.has(pathname);
  const openSearch = () => setCommandOpen(true);

  return (
    <TodayInboxProvider>
      <TopbarSlotProvider node={slot}>
        <div className="flex h-svh overflow-hidden bg-background">
          <AppRail onOpenSearch={openSearch} className="hidden md:flex" />
          {subnavCollapsed ? null : <AppSubnav block={block} onOpenSearch={openSearch} className="hidden xl:flex" />}
          <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden pb-[78px] md:my-2 md:mr-2 md:rounded-[14px] md:border md:border-border md:bg-card md:pb-0 md:shadow-e1">
            <MobileHeader onOpenSearch={openSearch} showTitle={!fullBleed} className="flex md:hidden" />
            <AppTopbar onOpenSearch={openSearch} onSlot={setSlot} className="hidden md:flex" />
            <div
              className={cn(
                "flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden",
                !fullBleed && "gap-2 p-3 sm:gap-2.5 sm:p-4",
              )}
            >
              {children}
            </div>
          </main>
          <MobileTabbar className="md:hidden" />
        </div>
        <CommandMenu open={commandOpen} onOpenChange={setCommandOpen} items={commandItems} />
      </TopbarSlotProvider>
    </TodayInboxProvider>
  );
}

function isLocalHost() {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
}

const prefillLocalLogin = import.meta.env.DEV || isLocalHost();

export function LoginForm() {
  const setUser = useAuthStore((s) => s.setUser);
  const user = useAuthStore((s) => s.user);
  const authReady = useAuthStore((s) => s.authReady);
  const navigate = useNavigate();
  const { t } = useI18n();
  const [username, setUsername] = useState(prefillLocalLogin ? "admin" : "");
  const [password, setPassword] = useState(prefillLocalLogin ? "password" : "");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authReady || !user) return;
    navigate(POST_LOGIN_HREF, { replace: true });
  }, [authReady, user, navigate]);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(false);
    setSubmitting(true);

    try {
      const account = await login(username, password);
      setUser(account);
      navigate(POST_LOGIN_HREF, { replace: true });
    } catch {
      setError(true);
    } finally {
      setSubmitting(false);
    }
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
        <div className="relative">
          <Input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t("login.passwordPlaceholder")}
            className="h-11 rounded-xl pr-11"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? t("login.hidePassword") : t("login.showPassword")}
            aria-pressed={showPassword}
            aria-controls="login-password"
            className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-r-xl text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45"
          >
            {showPassword ? <EyeOff className="size-[18px]" strokeWidth={1.75} /> : <Eye className="size-[18px]" strokeWidth={1.75} />}
          </button>
        </div>
      </div>
      {error ? <p className="text-sm text-destructive">{t("login.error")}</p> : null}
      <Button type="submit" className="mt-1 h-11 w-full rounded-xl bg-brand-gradient text-[15px] font-semibold shadow-soft hover:opacity-95" disabled={submitting}>
        {submitting ? t("login.submitting") : t("login.submit")}
      </Button>
    </form>
  );
}