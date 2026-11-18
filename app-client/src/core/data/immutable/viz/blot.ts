import Field from "../../field/Field";
import type { CanonFill } from "../../field/viz/fill";
import type Point from "../math/point";
import type { Fill } from "./fill";
import type { Shape } from "./shape";

export default class Blot {
  constructor(
    public readonly origin: Point,
    public readonly shape: Shape,
    public readonly fillField: Field<Fill, CanonFill>,
  ) {
    // Empty
  }

  get fill(): Fill {
    return this.fillField.rep;
  }

  withOrigin(origin: Point): Blot {
    return new Blot(
      origin,
      this.shape,
      this.fillField,
    );
  }

  withShape(shape: Shape): Blot {
    return new Blot(
      this.origin,
      shape,
      this.fillField,
    );
  }

  withFill(fill: Fill): Blot {
    return new Blot(
      this.origin,
      this.shape,
      Field.fromRep(fill),
    );
  }

  clone(): Blot {
    return new Blot(
      this.origin,
      this.shape,
      this.fillField,
    );
  }

  static from(
    origin: Point,
    shape: Shape,
    fill: Fill,
  ) {
    return new Blot(
      origin,
      shape,
      Field.fromRep(fill),
    );
  }
};
