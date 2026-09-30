import type Circle from "./Circle";
import Color from "./Color";

export default class Canvas {
  constructor(
    public readonly bgColor: Color = new Color("#000000"),
    public readonly shapes: Circle[] = [ ],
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
