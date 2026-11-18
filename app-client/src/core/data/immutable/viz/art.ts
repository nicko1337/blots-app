import type { CanonFill } from "../../parse/viz/fill";
import Field from "../Field";
import type Blot from "./blot";
import Srgb8 from "./color";
import type { Fill } from "./fill";

export default class Art {
  constructor(
    public readonly bgFillField: Field<Fill, CanonFill>,
    public readonly blots: Blot[],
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

  withBlots(blots: Blot[]): Art {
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
    blots: Blot[] = [ ],
  ): Art {
    return new Art(
      Field.fromRep(bgFill),
      blots,
    );
  }
};
