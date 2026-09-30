import Point from "./Point";
import type Transform from "./Transform";

export default class RectangleTransform implements Transform {
  constructor(
    private width: number,
    private height: number,
  ) {
    // Empty
  }

  transformGlobalToLocal(pt: Point): Point {
    return new Point(
      pt.x / this.width,
      pt.y / this.height,
    );
  }

  transformLocalToGlobal(pt: Point): Point {
    return new Point(
      pt.x * this.width,
      pt.y * this.height,
    );
  }

  clone() {
    return new RectangleTransform(
      this.width,
      this.height,
    );
  }
};
