import Point from "./point";

export default interface Transform {
  transformGlobalPointToLocal(pt: Point): Point;

  transformLocalPointToGlobal(pt: Point): Point;

  transformGlobalLengthToLocal(length: number): number;

  transformLocalLengthToGlobal(length: number): number;
};

export class ZoomTransform implements Transform {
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
