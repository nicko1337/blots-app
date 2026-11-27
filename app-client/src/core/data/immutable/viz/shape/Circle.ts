import type { float } from "~/lexicons/app/blots/math";
import Field from "../../Field";

export default class Circle {
  constructor(
    readonly radiusField: Field<number, float.Main>
  ) {
    // Empty
  }

  get radius(): number {
    return this.radiusField.rep;
  }

  withRadius(radius: number): Circle {
    return new Circle(
      Field.fromRep(radius),
    );
  }

  clone(): Circle {
    return new Circle(
      this.radiusField,
    );
  }

  static from(
    radius: number,
  ) {
    return new Circle(
      Field.fromRep(radius),
    );
  }
};
