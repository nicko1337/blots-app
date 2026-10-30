import type Circle from "./Circle";

type Value = Circle | DummyShape;

export default class Shape {
  constructor(
    public readonly value: Value,
  ) {
    // Empty
  }

  withValue(value: Value): Shape {
    return new Shape(
      value,
    );
  }

  clone(): Shape {
    return new Shape(
      this.value,
    );
  }
};

// Exists solely to test the shape value type
class DummyShape {
  // Empty
};
