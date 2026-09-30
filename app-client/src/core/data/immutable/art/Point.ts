export default class Point {
  constructor(
    public readonly x: number,
    public readonly y: number,
  ) {
    // Empty
  }

  withX(x: number): Point {
    return new Point(
      x,
      this.y,
    )
  }

  withY(y: number): Point {
    return new Point(
      this.x,
      y,
    )
  }

  clone(): Point {
    return new Point(
      this.x,
      this.y,
    )
  }
};
