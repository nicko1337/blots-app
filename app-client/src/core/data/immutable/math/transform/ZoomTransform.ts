import Point from "../Point";
import type Transform from "../Transform";

export default class ZoomTransform implements Transform {
  constructor(
    readonly level: number,
  ) {
    // Empty
  }

  transformGlobalPointToLocal(pt: Point): Point {
    return Point.from(
      pt.x / this.level,
      pt.y / this.level,
    );
  }

  transformLocalPointToGlobal(pt: Point): Point {
    return Point.from(
      pt.x * this.level,
      pt.y * this.level,
    );
  }

  transformGlobalLengthToLocal(length: number): number {
    return length / this.level;
  }

  transformLocalLengthToGlobal(length: number): number {
    return length * this.level;
  }

  withLevel(level: number): ZoomTransform {
    return new ZoomTransform(
      level,
    );
  }

  clone() {
    return new ZoomTransform(
      this.level,
    );
  }
};
