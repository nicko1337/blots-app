import { useEffect, useRef, useState } from "react";
import { render } from "~/core/canvas/composer/render";
import type { DrawingContext } from "~/core/canvas/composer/types";
import Pipeline from "~/core/data/immutable/composer/Pipeline";
import State from "~/core/data/immutable/composer/State";
import ZoomTransform from "~/core/data/immutable/math/transform/ZoomTransform";
import type Canvas from "~/core/data/immutable/viz/Art";

type ArtworkCanvasProps = {
  canvas?: Canvas;
};

export default function ArtworkCanvas({ canvas }: ArtworkCanvasProps) {
  const elemRef = useRef<HTMLCanvasElement>(null);
  const [ ctx, setCtx ] = useState<DrawingContext|null>(null);

  const clearCanvas = (ctx: DrawingContext) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  };

  useEffect(() => {
    if(!elemRef.current) {
      return;
    }

    const ctx = elemRef.current.getContext("2d", { alpha: false });
    // TODO handle failure to acquire ctx?
    setCtx(ctx);

    return () => {
      if(ctx) {
        clearCanvas(ctx);
      }
    }
  }, [ elemRef ]);

  useEffect(() => {
    if(!ctx || !canvas) {
      return;
    }

    // TODO this is copied from the io reducer; move it somewhere else
    // TODO remember to support resize
    let vizSize = ctx.canvas.getBoundingClientRect().width;
    let drawSize = vizSize * devicePixelRatio;
    let plTf = new ZoomTransform(vizSize);
    ctx.canvas.width = drawSize;
    ctx.canvas.height = drawSize;

    const state = new State(canvas, undefined, new Pipeline(ctx, plTf));
    render(state);

    return () => {
      clearCanvas(ctx);
    };
  }, [ ctx ]);

  return (
    <canvas ref={elemRef} style={{ width: "100%", height: "100%" }} className="round-content bordered-content"></canvas>
  );
};
