"use client";

import { useEffect } from "react";
import { Toaster } from "sonner";
import { useLocaleStore } from "@/stores/locale-store";

function DocumentLocale() {
  const locale = useLocaleStore((s) => s.locale);
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DocumentLocale />
      {children}
      <Toaster richColors position="top-right" />
    </>
  );
}
