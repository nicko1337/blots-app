import type Circle from "../art/Circle";
import type Point from "../art/Point";

export default class Selection {
  constructor(
    public readonly touchStartPoint: Point|null = null,
    public readonly shape: Circle|null = null,
    public readonly isActivated: boolean = false,
  ) {
    // Empty
  }

  withTouchStartPoint(touchStartPoint: Point|null): Selection {
    return new Selection(
      touchStartPoint,
      this.shape,
      this.isActivated
    );
  }

  withShape(shape: Circle|null): Selection {
    return new Selection(
      this.touchStartPoint,
      shape,
      this.isActivated,
    );
  }

  withIsActivated(isActivated: boolean): Selection {
    return new Selection(
      this.touchStartPoint,
      this.shape,
      isActivated,
    );
  }

  clone(): Selection {
    return new Selection(
      this.touchStartPoint,
      this.shape,
      this.isActivated,
    );
  }
};
