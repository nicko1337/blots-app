import type { DrawingContext } from "~/core/canvas/composer/types";
import Canvas from "../art/Canvas";
import Selection from "./Selection";
import type Pipeline from "./Pipeline";

export default class State {
  constructor(
    public readonly canvas: Canvas = new Canvas(),
    public readonly sel: Selection = new Selection(),
    public readonly pipeline: Pipeline|null = null,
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
