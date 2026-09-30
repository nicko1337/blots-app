import type Circle from "../art/Circle";
import type Point from "../art/Point";

export default class Selection {
  constructor(
    public point: Point|null = null,
    public shape: Circle|null = null,
  ) {
    // Empty
  }

  withPoint(point: Point|null): Selection {
    return new Selection(
      point,
      this.shape,
    );
  }

  withShape(shape: Circle|null): Selection {
    return new Selection(
      this.point,
      shape,
    );
  }

  clone(): Selection {
    return new Selection(
      this.point,
      this.shape,
    );
  }
};
