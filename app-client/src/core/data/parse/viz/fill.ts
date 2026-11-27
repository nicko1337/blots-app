import type { $Typed, Unknown$TypedObject } from "@atproto/lex";
import { color } from "~/lexicons/app/blots/viz";
import Srgb8 from "../../immutable/viz/color/Srgb8";
import type { Fill } from "../../immutable/viz/Fill";
import FieldParser from "../FieldParser";
import { Srgb8Parser } from "./color";

// TODO allow for different color types?
export type CanonFill = $Typed<color.Srgb8> | Unknown$TypedObject;

export default class FillParser extends FieldParser<Fill, CanonFill> {
  convertRep(x: Fill): CanonFill {
    // This assumes sRGB color code in hex format ("#RRGGBB")

    if(x instanceof Srgb8) {
      const srgb8Parser = new Srgb8Parser();

      return {
        $type: "app.blots.viz.color#srgb8",
        ...srgb8Parser.convertRep(x),
      }
    }

    const _: never = x;
    throw new TypeError(`Unrecognized fill type (rep): ${x}`);
  }

  convertCanon(x: CanonFill): Fill {
    if(color.srgb8.isTypeOf(x)) {
      const srgb8Parser = new Srgb8Parser();
      return srgb8Parser.convertCanon(x as color.Srgb8);
    }

    throw new TypeError(`Unrecognized fill type (canon): ${x.$type}`);
  }
};
