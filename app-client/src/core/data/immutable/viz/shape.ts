import type { float } from "~/lexicons/app/blots/math";
import Field from "../../field/Field";

export type Shape = Circle | DummyShape;

export class Circle {
  constructor(
    public readonly radiusField: Field<number, float.Main>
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

// Exists solely to test the shape type
export class DummyShape {
  // Empty
};
