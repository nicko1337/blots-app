import type State from "~/core/data/immutable/composer/State";

export function render(state: State): void {
  const ctx = state.mutCtx!;
  const { canvas } = state;

  ctx.save();

  ctx.scale(ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = canvas.bgColor.htmlCode;
  ctx.fillRect(0, 0, 1, 0);

  for(let i = 0; i < canvas.shapes.length; i++) {
    ctx.save();

    const shape = canvas.shapes[i];
    ctx.fillStyle = shape.color.htmlCode;
    ctx.beginPath();
    ctx.arc(shape.point.x, shape.point.y, shape.radius, 0, Math.PI * 2);
    ctx.fill();

    if(shape === state.sel.shape) {
      // Draw outline
      ctx.globalCompositeOperation = "difference"; // Always visible
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.0 / ctx.canvas.width;
      ctx.beginPath();
      ctx.arc(shape.point.x, shape.point.y, shape.radius - ctx.lineWidth * 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  ctx.restore();
};
