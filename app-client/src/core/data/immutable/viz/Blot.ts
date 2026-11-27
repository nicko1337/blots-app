import type { CanonFill } from "../../parse/viz/fill";
import Field from "../Field";
import type Point from "../math/Point";
import type { Fill } from "./Fill";
import type { Shape } from "./Shape";

export default class Blot {
  constructor(
    readonly origin: Point,
    readonly shape: Shape,
    readonly fillField: Field<Fill, CanonFill>,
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
