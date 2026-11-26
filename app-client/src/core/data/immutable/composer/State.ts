import Art from "../viz/art";
import Metrics from "./metrics";
import Palette from "./palette/palette";
import type Pipeline from "./pipeline";
import Selection from "./selection";

export default class State<Unit> {
  constructor(
    readonly art: Art = Art.from(),
    readonly sel: Selection = new Selection(new Palette()),
    readonly pipeline: Pipeline|null = null,
    readonly metrics: Metrics<Unit> = Metrics.fromEmpty<Unit>(),
    readonly isDirty: boolean = false,
  ) {
    // Empty
  }

  withArt(art: Art): State<Unit> {
    return new State(
      art,
      this.sel,
      this.pipeline,
      this.metrics,
      this.isDirty,
    );
  }

  withSel(sel: Selection): State<Unit> {
    return new State(
      this.art,
      sel,
      this.pipeline,
      this.metrics,
      this.isDirty,
    );
  }

  withPipeline(pipeline: Pipeline|null): State<Unit> {
    return new State(
      this.art,
      this.sel,
      pipeline,
      this.metrics,
      this.isDirty,
    );
  }

  withMetrics(metrics: Metrics<Unit>): State<Unit> {
    return new State(
      this.art,
      this.sel,
      this.pipeline,
      metrics,
      this.isDirty,
    );
  }

  withIsDirty(isDirty: boolean): State<Unit> {
    return new State(
      this.art,
      this.sel,
      this.pipeline,
      this.metrics,
      isDirty,
    );
  }

  clone(): State<Unit> {
    return new State(
      this.art,
      this.sel,
      this.pipeline,
      this.metrics,
      this.isDirty,
    );
  }
};
