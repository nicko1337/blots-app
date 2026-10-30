import type State from "~/core/data/immutable/composer/State";
import { OUTLINE_WIDTH } from "./reducer/io/lengths";
import type Shape from "~/core/data/immutable/art/Shape";
import Circle from "~/core/data/immutable/art/Circle";
import type Pipeline from "~/core/data/immutable/composer/Pipeline";

function getCtx(state: State<any>): typeof Pipeline['prototype']['mutCtx'] {
  return state.pipeline!.mutCtx;
}

export function render(state: State<any>): void {
  const ctx = getCtx(state);
  const { canvas } = state;

  ctx.save();

  ctx.scale(ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = canvas.bgColor.cssCode;
  ctx.fillRect(0, 0, 1, 1);

  // Draw shapes
  for(let i = 0; i < canvas.shapes.length; i++) {
    renderShape(state, canvas.shapes[i]);
  }

  // Draw outline (may not have shape in shapes array)
  if(state.sel.primaryShape) {
    renderShapeOutline(state, state.sel.primaryShape.shape);
  }

  ctx.restore();
};

function renderShape(state: State<any>, shape: Shape): void {
  const ctx = getCtx(state);

  ctx.save();

  if(shape.value instanceof Circle) {
    const circle = shape.value;
    ctx.fillStyle = circle.color.cssCode;
    ctx.beginPath();
    ctx.arc(circle.point.x, circle.point.y, circle.radius, 0, Math.PI * 2);
    ctx.fill();
  } else {
    console.warn("Unrecognized shape: %o", shape);
  }

  ctx.restore();
}

function renderShapeOutline(state: State<any>, shape: Shape): void {
  const ctx = getCtx(state);

  ctx.save();
  ctx.globalCompositeOperation = "difference"; // Always visible
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = state.metrics.transformGlobalLengthToLocal(OUTLINE_WIDTH);

  if(shape.value instanceof Circle) {
    const circle = shape.value;
    ctx.beginPath();
    ctx.arc(circle.point.x, circle.point.y, circle.radius - ctx.lineWidth * 0.5, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    console.warn("Unrecognized shape: %o", shape);
  }

  ctx.restore();
}
