import { color } from "~/lexicons/app/blots/viz";
import Srgb8 from "../../immutable/viz/color";
import FieldConverter from "../FieldConverter";

export type CanonSrgb8 = color.Srgb8;

export class Srgb8Converter extends FieldConverter<Srgb8, CanonSrgb8> {
  convertRep(x: Srgb8): CanonSrgb8 {
    return {
      rgb: x.rgb,
    }
  }

  convertCanon(x: CanonSrgb8): Srgb8 {
    x = color.srgb8.parse(x);

    return new Srgb8(
      x.rgb,
    );
  }
};
