"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Factory, LogOut } from "lucide-react";
import { DemoBanner } from "@/components/shared/demo-banner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { filterNav, mobileNav } from "@/lib/auth/navigation";
import { roleLabels } from "@/lib/auth/permissions";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

export function MobileShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  useEffect(() => {
    if (!user) router.replace("/login");
  }, [user, router]);

  if (!user) return null;

  const nav = filterNav(mobileNav, user.role);
  const initials = user.name
    .split(" ")
    .slice(-2)
    .map((p) => p[0])
    .join("");

  return (
    <>
      <DemoBanner />
      <div className="mx-auto flex min-h-screen max-w-lg flex-col bg-background">
        <header className="border-b border-border/80 bg-card/95 px-4 py-4 shadow-sm backdrop-blur-xl">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/25">
                <Factory className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-base font-bold">Balitex Xưởng</h1>
                <p className="text-xs text-muted-foreground">{roleLabels[user.role]}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Avatar className="h-9 w-9">
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => {
                  setUser(null);
                  router.push("/login");
                }}
                aria-label="Đăng xuất"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">Xin chào, {user.name}</p>
        </header>
        <main className="flex-1 px-4 py-5">{children}</main>
        <nav
          className="sticky bottom-0 grid border-t border-border/80 bg-card/95 shadow-[0_-8px_24px_rgba(15,23,42,0.06)] backdrop-blur-xl"
          style={{ gridTemplateColumns: `repeat(${Math.max(nav.length, 1)}, 1fr)` }}
        >
          {nav.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative py-4 text-center text-sm font-semibold transition",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                {active ? (
                  <span className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-primary" />
                ) : null}
                {item.title}
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}