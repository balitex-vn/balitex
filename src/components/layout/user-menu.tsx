"use client";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, LogOut, Moon, Sun } from "lucide-react";
import { ChangePasswordDialog } from "@/components/auth/change-password-dialog";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { MessageKey } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import type { Role } from "@/lib/schemas/common";
import { avatarStyle, getInitials } from "@/lib/ui/avatar-style";
import { cn } from "@/lib/utils";
import { logoutSession } from "@/lib/auth/login";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";

export function roleKey(role: Role): MessageKey {
  return `role.${role}` as MessageKey;
}

export function InitialsAvatar({ name, size = 28, className }: { name: string; size?: number; className?: string }) {
  const { bg, fg } = avatarStyle(name);
  return (
    <Avatar className={cn("shrink-0 rounded-full after:hidden", className)} style={{ width: size, height: size }}>
      <AvatarFallback
        className="rounded-full font-semibold tracking-[0.02em]"
        style={{ background: bg, color: fg, fontSize: Math.max(9, Math.round(size * 0.36)) }}
      >
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

/** Theme toggle as a two-button segment (light / dark). */
export function ThemeSegment({ className }: { className?: string }) {
  const { t } = useI18n();
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const options = [
    { id: "light" as const, icon: Sun, label: t("shell.themeLight") },
    { id: "dark" as const, icon: Moon, label: t("shell.themeDark") },
  ];
  return (
    <div role="group" aria-label={t("shell.theme")} className={cn("inline-flex rounded-lg border border-line-subtle bg-sunk p-0.5", className)}>
      {options.map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          type="button"
          aria-label={label}
          aria-pressed={theme === id}
          onClick={() => setTheme(id)}
          className={cn(
            "flex h-[26px] cursor-pointer items-center gap-1.5 rounded-md px-2 text-[12px] font-medium text-muted-foreground transition-colors",
            theme === id && "bg-card text-foreground shadow-e1",
          )}
        >
          <Icon className="size-3.5" />
          {label}
        </button>
      ))}
    </div>
  );
}

/** Avatar button + account menu (sign-out, theme, language). Lives at the bottom of the rail and in the mobile header. */
export function UserMenu({ size = 30, side = "right" }: { size?: number; side?: "right" | "bottom" | "top" }) {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const navigate = useNavigate();
  const [passwordOpen, setPasswordOpen] = useState(false);
  const { t } = useI18n();
  if (!user) return null;

  return (
    <>
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("shell.account")}
          className="cursor-pointer rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
        >
          <InitialsAvatar name={user.name} size={size} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side={side} align="end" sideOffset={8} className="w-64 rounded-xl">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="p-0 font-normal">
            <div className="flex items-center gap-2.5 px-1.5 py-1.5">
              <InitialsAvatar name={user.name} size={32} />
              <div className="grid min-w-0 flex-1 leading-tight">
                <span className="truncate text-[13px] font-semibold text-foreground">{user.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {t(roleKey(user.role))} · {user.email ?? user.username}
                </span>
              </div>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <div className="flex items-center justify-between gap-2 px-1.5 py-1.5">
            <ThemeSegment />
            <LocaleSwitcher />
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setPasswordOpen(true)}>
            <KeyRound className="size-4" />
            {t("users.changePassword.action")}
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => {
              void logoutSession().finally(() => {
                setUser(null);
                navigate("/login");
              });
            }}
          >
            <LogOut className="size-4" />
            {t("common.signOut")}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
    <ChangePasswordDialog open={passwordOpen} onOpenChange={setPasswordOpen} />
    </>
  );
}
