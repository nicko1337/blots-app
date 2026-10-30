import type { color } from "~/lexicons/app/blots/viz";
import Field from "../Field";
import Color from "./Color";
import type Shape from "./Shape";

export default class Canvas {
  constructor(
    public readonly bgColorField: Field<Color, color.Main>,
    public readonly shapes: Shape[],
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

  withShapes(shapes: Shape[]): Canvas {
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
    shapes: Shape[] = [ ],
  ): Canvas {
    return new Canvas(
      Field.fromRep(bgColor),
      shapes,
    );
  }
};
