import type Point from "../math/point";
import type PrimaryBlotSelection from "./primaryBlotSelection";

export default class Selection {
  constructor(
    public readonly touchStartPoint: Point|null = null,
    public readonly touchEndPoint: Point|null = null,
    public readonly primaryBlot: PrimaryBlotSelection|null = null,
  ) {
    // Empty
  }

  withTouchStartPoint(touchStartPoint: Point|null): Selection {
    return new Selection(
      touchStartPoint,
      this.touchEndPoint,
      this.primaryBlot,
    );
  }

  withTouchEndPoint(touchEndPoint: Point|null): Selection {
    return new Selection(
      this.touchStartPoint,
      touchEndPoint,
      this.primaryBlot,
    );
  }

  withPrimaryBlot(primaryBlot: PrimaryBlotSelection|null): Selection {
    return new Selection(
      this.touchStartPoint,
      this.touchEndPoint,
      primaryBlot,
    );
  }

  clone(): Selection {
    return new Selection(
      this.touchStartPoint,
      this.touchEndPoint,
      this.primaryBlot,
    );
  }
};
