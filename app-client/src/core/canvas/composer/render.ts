import type Pipeline from "~/core/data/immutable/composer/pipeline";
import type State from "~/core/data/immutable/composer/state";
import type { PlacedBlot } from "~/core/data/immutable/viz/art";
import { Circle } from "~/core/data/immutable/viz/shape";
import { OUTLINE_WIDTH } from "./reducer/io/lengths";

function getCtx(state: State<any>): typeof Pipeline['prototype']['mutCtx'] {
  return state.pipeline!.mutCtx;
}

export function render(state: State<any>): void {
  const ctx = getCtx(state);
  const { art } = state;

  ctx.save();

  ctx.scale(ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = `#${art.bgFill.rgb.toString(16).padStart(6, "0")}`;
  ctx.fillRect(0, 0, 1, 1);

  // Draw shapes
  for(let i = 0; i < art.blots.length; i++) {
    renderBlot(state, art.blots[i]);
  }

  // Draw outline (may not have shape in shapes array)
  if(state.sel.primaryBlot) {
    renderBlotOutline(state, state.sel.primaryBlot.blot);
  }

  ctx.restore();
};

function renderBlot(state: State<any>, blot: PlacedBlot): void {
  const ctx = getCtx(state);

  ctx.save();

  if(blot.blot.shape instanceof Circle) {
    const circle = blot.blot.shape;
    ctx.fillStyle = `#${blot.blot.fill.rgb.toString(16).padStart(6, "0")}`;
    ctx.beginPath();
    ctx.arc(blot.origin.x, blot.origin.y, circle.radius, 0, Math.PI * 2);
    ctx.fill();
  } else {
    console.warn("Unrecognized shape: %o", blot.blot.shape);
  }

  ctx.restore();
}

function renderBlotOutline(state: State<any>, blot: PlacedBlot): void {
  const ctx = getCtx(state);

  ctx.save();
  ctx.globalCompositeOperation = "difference"; // Always visible
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = state.metrics.transformGlobalLengthToLocal(OUTLINE_WIDTH);

  if(blot.blot.shape instanceof Circle) {
    const circle = blot.blot.shape;
    ctx.beginPath();
    ctx.arc(blot.origin.x, blot.origin.y, circle.radius - ctx.lineWidth * 0.5, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    console.warn("Unrecognized shape: %o", blot);
  }

  ctx.restore();
}
