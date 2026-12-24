const FONT_REGULAR = '400 12px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const FONT_SEMIBOLD = '600 12px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

let canvas: HTMLCanvasElement | null = null;

function context(): CanvasRenderingContext2D | null {
  if (typeof document === "undefined") return null;
  canvas ??= document.createElement("canvas");
  return canvas.getContext("2d");
}

/** Approximate rendered width for toolbar `text-xs` labels (SSR-safe fallback). */
export function measureTextWidth(text: string, font: string = FONT_REGULAR): number {
  if (!text) return 0;
  const ctx = context();
  if (!ctx) return text.length * 7;
  ctx.font = font;
  return ctx.measureText(text).width;
}

export function maxTextWidth(texts: readonly string[], font: string = FONT_REGULAR): number {
  let max = 0;
  for (const text of texts) {
    max = Math.max(max, measureTextWidth(text, font));
  }
  return max;
}

export const measureTextFonts = { regular: FONT_REGULAR, semibold: FONT_SEMIBOLD } as const;