import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { CLOSE_FLOATING_PANELS_EVENT } from "@/lib/ui/close-floating-panels";

export type DropdownPosition = {
  top: number;
  left: number;
  width: number;
};

type UseDropdownMenuOptions = {
  disabled?: boolean;
  gap?: number;
  repositionDeps?: unknown[];
  positionAnchorRef?: RefObject<HTMLElement | null>;
  align?: "start" | "end";
};

export function useDropdownMenu({
  disabled = false,
  gap = 8,
  repositionDeps = [],
  positionAnchorRef,
  align = "start",
}: UseDropdownMenuOptions = {}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<DropdownPosition>({ top: 0, left: 0, width: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const updatePosition = useCallback((): void => {
    const anchor = positionAnchorRef?.current ?? triggerRef.current;
    if (!anchor) return;

    const measureEl =
      anchor.querySelector<HTMLElement>('[data-slot="input-group"]') ?? anchor;
    const triggerRect = measureEl.getBoundingClientRect();
    const viewportPadding = 8;
    const menuHeight = menuRef.current?.offsetHeight ?? 240;

    const preferredTop = triggerRect.bottom + gap;
    const flipTop = triggerRect.top - menuHeight - gap;
    const top =
      preferredTop + menuHeight <= window.innerHeight - viewportPadding || flipTop < viewportPadding
        ? preferredTop
        : flipTop;

    const menuWidth = menuRef.current?.offsetWidth || triggerRect.width;
    const desiredLeft = align === "end" ? triggerRect.right - menuWidth : triggerRect.left;
    const maxLeft = Math.max(viewportPadding, window.innerWidth - menuWidth - viewportPadding);
    const left = Math.min(Math.max(desiredLeft, viewportPadding), maxLeft);

    setPosition({
      top,
      left,
      width: triggerRect.width,
    });
  }, [gap, positionAnchorRef, align]);

  const close = useCallback((): void => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent): void => {
      const target = event.target as Node;
      const clickedInsideTrigger = triggerRef.current?.contains(target) ?? false;
      const clickedInsideAnchor = positionAnchorRef?.current?.contains(target) ?? false;
      const clickedInsideMenu = menuRef.current?.contains(target) ?? false;

      if (!clickedInsideTrigger && !clickedInsideAnchor && !clickedInsideMenu) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, positionAnchorRef]);

  useEffect(() => {
    if (!open) return;

    updatePosition();
    const rafId = window.requestAnimationFrame(updatePosition);
    const handleReposition = (): void => updatePosition();

    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reposition when menu content changes
  }, [open, updatePosition, ...repositionDeps]);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  useEffect(() => {
    const onClosePanels = (): void => setOpen(false);
    document.addEventListener(CLOSE_FLOATING_PANELS_EVENT, onClosePanels);
    return () => document.removeEventListener(CLOSE_FLOATING_PANELS_EVENT, onClosePanels);
  }, []);

  return {
    open,
    setOpen,
    close,
    position,
    triggerRef,
    menuRef,
  };
}