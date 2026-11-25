"use client";

import { useCallback } from "react";
import { translate, type Translator } from "@/lib/i18n";
import { useLocaleStore } from "@/stores/locale-store";

export function useI18n() {
  const locale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);
  const t = useCallback<Translator>((key, vars) => translate(locale, key, vars), [locale]);
  return { locale, setLocale, t };
}
