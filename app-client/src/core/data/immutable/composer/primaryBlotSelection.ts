import type Point from "../math/point";
import type { PlacedBlot } from "../viz/art";

type Mode = "idle" | "size" | "translate";

type Seniority = "pending" | "fresh" | "historic";

export default class PrimaryBlotSelection {
  constructor(
    public readonly offset: Point,
    public readonly mode: Mode,
    public readonly blot: PlacedBlot,
    public readonly seniority: Seniority,
  ) {
    // Empty
  }

  withOffset(offset: Point): PrimaryBlotSelection {
    return new PrimaryBlotSelection(
      offset,
      this.mode,
      this.blot,
      this.seniority,
    );
  }

  withMode(mode: Mode): PrimaryBlotSelection {
    return new PrimaryBlotSelection(
      this.offset,
      mode,
      this.blot,
      this.seniority,
    );
  }

  withBlot(blot: PlacedBlot): PrimaryBlotSelection {
    return new PrimaryBlotSelection(
      this.offset,
      this.mode,
      blot,
      this.seniority,
    );
  }

  withSeniority(seniority: Seniority): PrimaryBlotSelection {
    return new PrimaryBlotSelection(
      this.offset,
      this.mode,
      this.blot,
      seniority,
    );
  }

  clone(): PrimaryBlotSelection {
    return new PrimaryBlotSelection(
      this.offset,
      this.mode,
      this.blot,
      this.seniority,
    );
  }
};
