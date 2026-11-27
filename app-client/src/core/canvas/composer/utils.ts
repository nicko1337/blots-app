import type Point from "~/core/data/immutable/math/Point";
import type { DrawingContext } from "./types";

export function getDrawingContext(canvas: DrawingContext['canvas']): DrawingContext {
  return canvas.getContext("2d", { alpha: false })!;
};

export function getDistanceFromPoints(a: Point, b: Point): number {
  return Math.sqrt((a.x - b.x)**2 + (a.y - b.y)**2);
};
