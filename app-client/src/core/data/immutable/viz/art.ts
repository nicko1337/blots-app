import Field from "../../field/Field";
import type { CanonFill } from "../../field/viz/fill";
import type Point from "../math/point";
import type Blot from "./blot";
import Srgb8 from "./color";
import type { Fill } from "./fill";

export default class Art {
  constructor(
    public readonly bgFillField: Field<Fill, CanonFill>,
    public readonly blots: PlacedBlot[],
  ) {
    // Empty
  }

  get bgFill(): Fill {
    return this.bgFillField.rep;
  }

  withBgFill(bgFill: Fill): Art {
    return new Art(
      Field.fromRep(bgFill),
      this.blots,
    );
  }

  withBlots(blots: PlacedBlot[]): Art {
    return new Art(
      this.bgFillField,
      blots,
    );
  }

  clone(): Art {
    return new Art(
      this.bgFillField,
      this.blots,
    );
  }

  static from(
    bgFill: Fill = new Srgb8(0x000000),
    blots: PlacedBlot[] = [ ],
  ): Art {
    return new Art(
      Field.fromRep(bgFill),
      blots,
    );
  }
};

export class PlacedBlot {
  constructor(
    public readonly blot: Blot,
    public readonly origin: Point,
  ) {
    // Empty
  }

  withBlot(blot: Blot): PlacedBlot {
    return new PlacedBlot(
      blot,
      this.origin,
    );
  }

  withOrigin(origin: Point): PlacedBlot {
    return new PlacedBlot(
      this.blot,
      origin,
    );
  }

  clone(): PlacedBlot {
    return new PlacedBlot(
      this.blot,
      this.origin,
    );
  }
};
