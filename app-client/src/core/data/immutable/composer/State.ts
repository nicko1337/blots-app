import Art from "../viz/art";
import Metrics from "./metrics";
import Palette from "./palette/palette";
import type Pipeline from "./pipeline";
import Selection from "./selection";

export default class State<Unit> {
  constructor(
    public readonly art: Art = Art.from(),
    public readonly sel: Selection = new Selection(new Palette()),
    public readonly pipeline: Pipeline|null = null,
    public readonly metrics: Metrics<Unit> = Metrics.fromEmpty<Unit>(),
  ) {
    // Empty
  }

  withArt(canvas: Art): State<Unit> {
    return new State(
      canvas,
      this.sel,
      this.pipeline,
      this.metrics,
    );
  }

  withSel(sel: Selection): State<Unit> {
    return new State(
      this.art,
      sel,
      this.pipeline,
      this.metrics,
    );
  }

  withPipeline(pipeline: Pipeline|null): State<Unit> {
    return new State(
      this.art,
      this.sel,
      pipeline,
      this.metrics,
    );
  }

  withMetrics(metrics: Metrics<Unit>): State<Unit> {
    return new State(
      this.art,
      this.sel,
      this.pipeline,
      metrics,
    );
  }

  clone(): State<Unit> {
    return new State(
      this.art,
      this.sel,
      this.pipeline,
      this.metrics,
    );
  }
};
