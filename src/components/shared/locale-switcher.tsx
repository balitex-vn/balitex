"use client";

import { locales, type Locale } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";

const localeName: Record<Locale, string> = {
  vi: "VI",
  en: "EN",
};

export function LocaleSwitcher({ tone = "light" }: { tone?: "light" | "dark" }) {
  const { locale, setLocale, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t("common.language")}
      className={cn(
        "inline-flex rounded-full p-0.5 text-[11px] font-semibold tracking-wide",
        tone === "dark" ? "bg-white/8 text-sidebar-muted" : "border border-border bg-muted/70 text-muted-foreground",
      )}
    >
      {locales.map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            aria-pressed={active}
            onClick={() => setLocale(code)}
            className={cn(
              "rounded-full px-2.5 py-1 transition",
              active && tone === "dark" && "bg-white text-sidebar",
              active && tone === "light" && "bg-card text-foreground shadow-sm",
              !active && "hover:text-foreground",
            )}
          >
            {localeName[code]}
          </button>
        );
      })}
    </div>
  );
}
