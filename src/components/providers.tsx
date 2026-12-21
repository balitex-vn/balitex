"use client";

import { useEffect } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "sonner";
import { useLocaleStore } from "@/stores/locale-store";
import { useUiStore } from "@/stores/ui-store";
import { AuthBootstrap } from "@/components/auth-bootstrap";

function DocumentLocale() {
  const locale = useLocaleStore((s) => s.locale);
  const theme = useUiStore((s) => s.theme);
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider delay={0}>
      <DocumentLocale />
      <AuthBootstrap>{children}</AuthBootstrap>
      <Toaster richColors position="top-right" />
    </TooltipProvider>
  );
}
