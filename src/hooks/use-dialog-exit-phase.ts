import { useEffect, useState } from "react";

/** Match `duration-200` on dialog overlay/content (keep a few ms buffer). */
export const DIALOG_EXIT_MS = 220;

/**
 * Stays `true` briefly after `open` becomes false so dialog content can finish the CSS exit animation
 * without unmounting early (avoids empty-shell flicker).
 */
export function useDialogExitPhase(open: boolean, durationMs = DIALOG_EXIT_MS): boolean {
  const [visible, setVisible] = useState(open);

  useEffect(() => {
    if (open) {
      setVisible(true);
      return;
    }
    const id = window.setTimeout(() => setVisible(false), durationMs);
    return () => window.clearTimeout(id);
  }, [open, durationMs]);

  return visible;
}