/** Dispatched when modals / sheets start closing — closes portaled combobox menus. */
export const CLOSE_FLOATING_PANELS_EVENT = "balitex:close-floating-panels";

export function closeFloatingPanels(): void {
  if (typeof document === "undefined") return;
  document.dispatchEvent(new CustomEvent(CLOSE_FLOATING_PANELS_EVENT));
}