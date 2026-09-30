import type { DrawingContext } from "./types";

export function getDrawingContext(canvas: DrawingContext['canvas']): DrawingContext {
  return canvas.getContext("2d", { alpha: false })!;
};
