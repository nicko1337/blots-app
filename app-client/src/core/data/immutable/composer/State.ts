import type { DrawingContext } from "~/core/canvas/composer/types";
import Canvas from "../art/Canvas";
import Selection from "./Selection";
import type Pipeline from "./Pipeline";
import Metrics from "./Metrics";

export default class State<Unit> {
  constructor(
    public readonly canvas: Canvas = Canvas.from(),
    public readonly sel: Selection = new Selection(),
    public readonly pipeline: Pipeline|null = null,
    public readonly metrics: Metrics<Unit> = Metrics.fromEmpty<Unit>(),
  ) {
    // Empty
  }

  withCanvas(canvas: Canvas): State<Unit> {
    return new State(
      canvas,
      this.sel,
      this.pipeline,
      this.metrics,
    );
  }

  withSel(sel: Selection): State<Unit> {
    return new State(
      this.canvas,
      sel,
      this.pipeline,
      this.metrics,
    );
  }

  withPipeline(pipeline: Pipeline|null): State<Unit> {
    return new State(
      this.canvas,
      this.sel,
      pipeline,
      this.metrics,
    );
  }

  withMetrics(metrics: Metrics<Unit>): State<Unit> {
    return new State(
      this.canvas,
      this.sel,
      this.pipeline,
      metrics,
    );
  }

  clone(): State<Unit> {
    return new State(
      this.canvas,
      this.sel,
      this.pipeline,
      this.metrics,
    );
  }
};
