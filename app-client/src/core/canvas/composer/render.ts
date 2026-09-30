import type State from "~/core/data/immutable/composer/State";
import { OUTLINE_WIDTH } from "./reducer/io/lengths";

export function render(state: State<any>): void {
  const ctx = state.pipeline!.mutCtx;
  const { canvas } = state;

  ctx.save();

  ctx.scale(ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = canvas.bgColor.htmlCode;
  ctx.fillRect(0, 0, 1, 1);

  // Draw circles
  for(let i = 0; i < canvas.shapes.length; i++) {
    ctx.save();

    const shape = canvas.shapes[i];
    ctx.fillStyle = shape.color.htmlCode;
    ctx.beginPath();
    ctx.arc(shape.point.x, shape.point.y, shape.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Draw outline (may not have shape in shapes array)
  if(state.sel.primaryShape) {
    ctx.save();

    const { shape } = state.sel.primaryShape;
    ctx.globalCompositeOperation = "difference"; // Always visible
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = state.metrics.transformGlobalLengthToLocal(OUTLINE_WIDTH);
    ctx.beginPath();
    ctx.arc(shape.point.x, shape.point.y, shape.radius - ctx.lineWidth * 0.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  ctx.restore();
};
