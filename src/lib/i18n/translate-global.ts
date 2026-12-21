import { translate, type MessageKey, type TranslateVars } from "@/lib/i18n";
import { useLocaleStore } from "@/stores/locale-store";

/** Resolve copy outside React (hooks, stores) using the active locale. */
export function tGlobal(key: MessageKey, vars?: TranslateVars): string {
  return translate(useLocaleStore.getState().locale, key, vars);
}