import { color } from "~/lexicons/app/blots/viz";
import Srgb8 from "../../immutable/viz/color/Srgb8";
import FieldParser from "../FieldParser";

export class Srgb8Parser extends FieldParser<Srgb8, color.Srgb8> {
  convertRep(x: Srgb8): color.Srgb8 {
    return {
      rgb: x.rgb,
    }
  }

  convertCanon(x: color.Srgb8): Srgb8 {
    x = color.srgb8.parse(x);

    return new Srgb8(
      x.rgb,
    );
  }
};
