import type Point from "../art/Point";
import type PrimaryShapeSelection from "./PrimaryShapeSelection";

export default class Selection {
  constructor(
    public readonly touchStartPoint: Point|null = null,
    public readonly touchEndPoint: Point|null = null,
    public readonly primaryShape: PrimaryShapeSelection|null = null,
  ) {
    // Empty
  }

  withTouchStartPoint(touchStartPoint: Point|null): Selection {
    return new Selection(
      touchStartPoint,
      this.touchEndPoint,
      this.primaryShape,
    );
  }

  withTouchEndPoint(touchEndPoint: Point|null): Selection {
    return new Selection(
      this.touchStartPoint,
      touchEndPoint,
      this.primaryShape,
    );
  }

  withPrimaryShape(primaryShape: PrimaryShapeSelection|null): Selection {
    return new Selection(
      this.touchStartPoint,
      this.touchEndPoint,
      primaryShape,
    );
  }

  clone(): Selection {
    return new Selection(
      this.touchStartPoint,
      this.touchEndPoint,
      this.primaryShape,
    );
  }
};
