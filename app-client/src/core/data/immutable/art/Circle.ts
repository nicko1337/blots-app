import type { float } from "~/lexicons/internal/app/math";
import Field from "../Field";
import type Color from "./Color";
import type Point from "./Point";
import type { color } from "~/lexicons/internal/app/viz";

export default class Circle {
  constructor(
    public readonly point: Point,
    public readonly radiusField: Field<number, float.Main>,
    public readonly colorField: Field<Color, color.Main>,
  ) {
    // Empty
  }

  get radius(): number {
    return this.radiusField.rep;
  }

  get color(): Color {
    return this.colorField.rep;
  }

  withPoint(point: Point): Circle {
    return new Circle(
      point,
      this.radiusField,
      this.colorField,
    );
  }

  withRadius(radius: number): Circle {
    return new Circle(
      this.point,
      Field.fromRep(radius),
      this.colorField,
    );
  }

  withColor(color: Color): Circle {
    return new Circle(
      this.point,
      this.radiusField,
      Field.fromRep(color),
    );
  }

  clone(): Circle {
    return new Circle(
      this.point,
      this.radiusField,
      this.colorField,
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
      Field.fromRep(color),
    );
  }
};
