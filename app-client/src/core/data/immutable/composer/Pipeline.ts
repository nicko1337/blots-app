import type { DrawingContext } from "~/core/canvas/composer/types";
import type Transform from "../math/transform";

export default class Pipeline {
  constructor(
    // Only the reference is immutable, not the contents!
    public readonly mutCtx: DrawingContext,
    public readonly vizTransform: Transform,
  ) {
    // Empty
  }

  withMutCtx(mutCtx: DrawingContext): Pipeline {
    return new Pipeline(
      mutCtx,
      this.vizTransform,
    );
  }

  withVizTransform(vizTransform: Transform): Pipeline {
    return new Pipeline(
      this.mutCtx,
      vizTransform,
    );
  }

  clone(): Pipeline {
    return new Pipeline(
      this.mutCtx,
      this.vizTransform,
    );
  }
};
