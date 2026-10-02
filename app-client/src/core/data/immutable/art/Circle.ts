import type { Main as Float } from "~/lexicons/internal/app/math/float";
import Field from "../../field/Field";
import type Color from "./Color";
import type Point from "./Point";

export default class Circle {
  constructor(
    public readonly point: Point,
    public readonly radiusField: Field<number, Float>,
    public readonly color: Color,
  ) {
    // Empty
  }

  get radius(): number {
    return this.radiusField.rep;
  }

  withPoint(point: Point): Circle {
    return new Circle(
      point,
      this.radiusField,
      this.color,
    );
  }

  withRadius(radius: number): Circle {
    return new Circle(
      this.point,
      Field.fromRep(radius),
      this.color,
    );
  }

  withColor(color: Color): Circle {
    return new Circle(
      this.point,
      this.radiusField,
      color,
    );
  }

  clone(): Circle {
    return new Circle(
      this.point,
      this.radiusField,
      this.color,
    );
  }

  static from(
    point: Point,
    radius: number,
    color: Color,
  ) {
    return new Circle(
      point,
      Field.fromRep(radius),
      color,
    );
  }
};
