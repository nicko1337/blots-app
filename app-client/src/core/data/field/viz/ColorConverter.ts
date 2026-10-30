import { color } from "~/lexicons/app/blots/viz";
import Color from "../../immutable/art/Color";
import FieldConverter from "../FieldConverter";
import type { Srgb8 } from "~/lexicons/app/blots/viz/color.defs";

// TODO allow for different color types?
export default class ColorConverter extends FieldConverter<Color, color.Main> {
  convertRep(x: Color): color.Main {
    // This assumes sRGB color code in hex format ("#RRGGBB")

    return {
      value: {
        $type: "app.blots.viz.color#srgb8",
        r: parseInt(x.cssCode.substring(1, 3), 16),
        g: parseInt(x.cssCode.substring(3, 5), 16),
        b: parseInt(x.cssCode.substring(5, 7), 16),
      },
    };
  }

  convertCanon(x: color.Main): Color {
    x = color.main.parse(x);

    if(x.value.$type !== "app.blots.viz.color#srgb8") {
      throw new TypeError("Unrecognized color type: " + x.value.$type);
    }

    let srgb8 = x.value as Srgb8; // TODO does lex provide a better way to do this?

    // The RGB values should already be valid (incl. range)
    return new Color(
      "#" +
        srgb8.r.toString(16).padStart(2, "0") +
        srgb8.g.toString(16).padStart(2, "0") +
        srgb8.b.toString(16).padStart(2, "0")
    );
  }
};
