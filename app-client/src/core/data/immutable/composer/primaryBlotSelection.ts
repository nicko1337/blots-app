import type Point from "../math/point";
import type Blot from "../viz/blot";

type Mode = "idle" | "size" | "translate";

type Seniority = "pending" | "fresh" | "historic";

export default class PrimaryBlotSelection {
  constructor(
    readonly offset: Point,
    readonly mode: Mode,
    readonly blot: Blot,
    readonly seniority: Seniority,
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

  withBlot(blot: Blot): PrimaryBlotSelection {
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
