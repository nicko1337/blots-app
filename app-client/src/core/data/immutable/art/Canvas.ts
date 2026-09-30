import type Circle from "./Circle";
import Color from "./Color";

export default class Canvas {
  constructor(
    public bgColor: Color = new Color("#000000"),
    public shapes: Circle[] = [ ],
  ) {
    // Empty
  }

  withBgColor(bgColor: Color): Canvas {
    return new Canvas(
      bgColor,
      this.shapes,
    );
  }

  withShapes(shapes: Circle[]): Canvas {
    return new Canvas(
      this.bgColor,
      shapes,
    );
  }

  clone(): Canvas {
    return new Canvas(
      this.bgColor,
      this.shapes,
    );
  }
};
