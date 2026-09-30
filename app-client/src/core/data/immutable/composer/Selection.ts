import type Circle from "../art/Circle";
import type Point from "../art/Point";

export default class Selection {
  constructor(
    public touchStartPoint: Point|null = null,
    public shape: Circle|null = null,
    public isActivated: boolean = false,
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
