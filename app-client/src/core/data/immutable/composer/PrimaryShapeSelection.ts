import type Circle from "../art/Circle";
import type Point from "../art/Point";

type Mode = "idle" | "size" | "translate";

type Seniority = "pending" | "fresh" | "historic";

export default class PrimaryShapeSelection {
  constructor(
    public readonly offset: Point,
    public readonly mode: Mode,
    public readonly shape: Circle,
    public readonly seniority: Seniority,
  ) {
    // Empty
  }

  withOffset(offset: Point): PrimaryShapeSelection {
    return new PrimaryShapeSelection(
      offset,
      this.mode,
      this.shape,
      this.seniority,
    );
  }

  withMode(mode: Mode): PrimaryShapeSelection {
    return new PrimaryShapeSelection(
      this.offset,
      mode,
      this.shape,
      this.seniority,
    );
  }

  withShape(shape: Circle): PrimaryShapeSelection {
    return new PrimaryShapeSelection(
      this.offset,
      this.mode,
      shape,
      this.seniority,
    );
  }

  withSeniority(seniority: Seniority): PrimaryShapeSelection {
    return new PrimaryShapeSelection(
      this.offset,
      this.mode,
      this.shape,
      seniority,
    );
  }

  clone(): PrimaryShapeSelection {
    return new PrimaryShapeSelection(
      this.offset,
      this.mode,
      this.shape,
      this.seniority,
    );
  }
};
