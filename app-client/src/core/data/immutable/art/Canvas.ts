import type { color } from "~/lexicons/internal/app/viz";
import Field from "../Field";
import type Circle from "./Circle";
import Color from "./Color";

export default class Canvas {
  constructor(
    public readonly bgColorField: Field<Color, color.Main>,
    public readonly shapes: Circle[],
  ) {
    // Empty
  }

  get bgColor(): Color {
    return this.bgColorField.rep;
  }

  withBgColor(bgColor: Color): Canvas {
    return new Canvas(
      Field.fromRep(bgColor),
      this.shapes,
    );
  }

  withShapes(shapes: Circle[]): Canvas {
    return new Canvas(
      this.bgColorField,
      shapes,
    );
  }

  clone(): Canvas {
    return new Canvas(
      this.bgColorField,
      this.shapes,
    );
  }

  static from(
    bgColor: Color = new Color("#000000"),
    shapes: Circle[] = [ ],
  ): Canvas {
    return new Canvas(
      Field.fromRep(bgColor),
      shapes,
    );
  }
};
