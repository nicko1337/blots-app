import type Circle from "./shape/Circle";

export type Shape = Circle | DummyShape;

// Exists solely to test the shape type
export class DummyShape {
  // Empty
};
