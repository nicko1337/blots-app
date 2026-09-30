import type Color from "./Color";
import type Point from "./Point";

export default class Circle {
  constructor(
    public readonly point: Point,
    public readonly radius: number,
    public readonly color: Color,
  ) {
    // Empty
  }

  withPoint(point: Point): Circle {
    return new Circle(
      point,
      this.radius,
      this.color,
    );
  }

  withRadius(radius: number): Circle {
    return new Circle(
      this.point,
      radius,
      this.color,
    );
  }

  withColor(color: Color): Circle {
    return new Circle(
      this.point,
      this.radius,
      color,
    );
  }

  clone(): Circle {
    return new Circle(
      this.point,
      this.radius,
      this.color,
    );
  }
};
