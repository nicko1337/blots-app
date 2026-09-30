import type { DrawingContext } from "~/core/canvas/composer/types";
import Canvas from "../art/Canvas";
import Selection from "./Selection";
import type Pipeline from "./Pipeline";

export default class State {
  constructor(
    public canvas: Canvas = new Canvas(),
    public sel: Selection = new Selection(),
    public pipeline: Pipeline|null = null,
  ) {
    // Empty
  }

  withCanvas(canvas: Canvas): State {
    return new State(
      canvas,
      this.sel,
      this.pipeline,
    );
  }

  withSel(sel: Selection): State {
    return new State(
      this.canvas,
      sel,
      this.pipeline,
    );
  }

  withPipeline(pipeline: Pipeline|null): State {
    return new State(
      this.canvas,
      this.sel,
      pipeline,
    );
  }

  clone(): State {
    return new State(
      this.canvas,
      this.sel,
      this.pipeline,
    );
  }
};
