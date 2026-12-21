export function isRealApiAuth(): boolean {
  return import.meta.env.VITE_REAL_API === "true";
}