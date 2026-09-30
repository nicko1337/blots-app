import type { DrawingContext } from "~/core/canvas/composer/types";
import Canvas from "../art/Canvas";
import Selection from "./Selection";

export default class State {
  constructor(
    public canvas: Canvas = new Canvas(),
    public sel: Selection = new Selection(),
    // Only the reference is immutable, not the contents!
    public mutCtx: DrawingContext|null = null,
  ) {
    // Empty
  }

  withCanvas(canvas: Canvas): State {
    return new State(
      canvas,
      this.sel,
      this.mutCtx,
    );
  }

  withSel(sel: Selection): State {
    return new State(
      this.canvas,
      sel,
      this.mutCtx,
    );
  }

  withMutCtx(mutCtx: DrawingContext|null): State {
    return new State(
      this.canvas,
      this.sel,
      mutCtx,
    );
  }

  clone(): State {
    return new State(
      this.canvas,
      this.sel,
      this.mutCtx,
    );
  }
};
