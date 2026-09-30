import type Circle from "../art/Circle";
import type Point from "../art/Point";

type Mode = "idle" | "size" | "translate";

export default class PrimaryShapeSelection {
  constructor(
    public readonly offset: Point,
    public readonly mode: Mode,
    public readonly shape: Circle,
    public readonly isActivated: boolean = false,
  ) {
    // Empty
  }

  withOffset(offset: Point): PrimaryShapeSelection {
    return new PrimaryShapeSelection(
      offset,
      this.mode,
      this.shape,
      this.isActivated,
    );
  }

  withMode(mode: Mode): PrimaryShapeSelection {
    return new PrimaryShapeSelection(
      this.offset,
      mode,
      this.shape,
      this.isActivated,
    );
  }

  withShape(shape: Circle): PrimaryShapeSelection {
    return new PrimaryShapeSelection(
      this.offset,
      this.mode,
      shape,
      this.isActivated,
    );
  }

  withIsActivated(isActivated: boolean): PrimaryShapeSelection {
    return new PrimaryShapeSelection(
      this.offset,
      this.mode,
      this.shape,
      isActivated,
    );
  }

  clone(): PrimaryShapeSelection {
    return new PrimaryShapeSelection(
      this.offset,
      this.mode,
      this.shape,
      this.isActivated,
    );
  }
};
