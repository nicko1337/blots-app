import Field from "../../field/Field";
import type { CanonFill } from "../../field/viz/fill";
import type { Fill } from "./fill";
import type { Shape } from "./shape";

export default class Blot {
  constructor(
    public readonly shape: Shape,
    public readonly fillField: Field<Fill, CanonFill>,
  ) {
    // Empty
  }

  get fill(): Fill {
    return this.fillField.rep;
  }

  withShape(shape: Shape): Blot {
    return new Blot(
      shape,
      this.fillField,
    );
  }

  withFill(fill: Fill): Blot {
    return new Blot(
      this.shape,
      Field.fromRep(fill),
    );
  }

  clone(): Blot {
    return new Blot(
      this.shape,
      this.fillField,
    );
  }

  static from(
    shape: Shape,
    fill: Fill,
  ) {
    return new Blot(
      shape,
      Field.fromRep(fill),
    );
  }
};
