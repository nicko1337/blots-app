import { art } from "~/lexicons/app/blots/viz";
import FillConverter from "../../field/viz/fill";
import Canvas from "../../immutable/viz/art";
import Parser from "../Parser";
import BlotParser from "./blot";

export default class ArtParser extends Parser<Canvas, art.Main> {
  serialize(x: Canvas): art.Main {
    const blotParser = new BlotParser();
    const fillConv = new FillConverter();

    return {
      blots: x.blots.map(b => blotParser.serialize(b)),
      bgFill: fillConv.toCanon(x.bgFillField),
    };
  }

  deserialize(x: art.Main): Canvas {
    x = art.main.parse(x);

    const blotParser = new BlotParser();
    const fillConv = new FillConverter();

    return new Canvas(
      fillConv.fromCanon(x.bgFill),
      x.blots.map(b => blotParser.deserialize(b)),
    );
  }
};
