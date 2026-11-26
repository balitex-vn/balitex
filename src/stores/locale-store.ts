"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { defaultLocale, type Locale } from "@/lib/i18n";

const LOCALE_STORAGE_KEY = "balitex-hr-locale";

function readPersistedLocale(): Locale {
  if (typeof window === "undefined") return defaultLocale;
  try {
    const raw = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (!raw) return defaultLocale;
    const parsed = JSON.parse(raw) as { state?: { locale?: unknown } };
    const loc = parsed.state?.locale;
    return loc === "en" || loc === "vi" ? loc : defaultLocale;
  } catch {
    return defaultLocale;
  }
}

type LocaleState = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
};

export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      locale: readPersistedLocale(),
      setLocale: (locale) => set({ locale }),
    }),
    { name: LOCALE_STORAGE_KEY },
  ),
);
