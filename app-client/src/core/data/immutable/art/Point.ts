import type { Main as Float } from "~/lexicons/internal/app/math/float.defs"
import Field from "../../field/Field"

export default class Point {
  constructor(
    public readonly xField: Field<number, Float>,
    public readonly yField: Field<number, Float>,
  ) {
    // Empty
  }

  get x(): number {
    return this.xField.rep;
  }

  get y(): number {
    return this.yField.rep;
  }

  withX(x: number): Point {
    return new Point(
      Field.fromRep(x),
      this.yField,
    )
  }

  withY(y: number): Point {
    return new Point(
      this.xField,
      Field.fromRep(y),
    )
  }

  clone(): Point {
    return new Point(
      this.xField,
      this.yField,
    )
  }

  static from(
    x: number,
    y: number,
  ): Point {
    return new Point(
      Field.fromRep(x),
      Field.fromRep(y),
    );
  }
};
