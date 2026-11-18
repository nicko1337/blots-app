import { art } from "~/lexicons/app/blots/viz";
import Canvas from "../../immutable/viz/art";
import Parser from "../Parser";
import BlotParser from "./blot";
import FillParser from "./fill";

export default class ArtParser extends Parser<Canvas, art.Main> {
  serialize(x: Canvas): art.Main {
    const blotParser = new BlotParser();
    const fillParser = new FillParser();

    return {
      blots: x.blots.map(b => blotParser.serialize(b)),
      bgFill: fillParser.serialize(x.bgFillField),
    };
  }

  deserialize(x: art.Main): Canvas {
    x = art.main.parse(x);

    const blotParser = new BlotParser();
    const fillParser = new FillParser();

    return new Canvas(
      fillParser.deserialize(x.bgFill),
      x.blots.map(b => blotParser.deserialize(b)),
    );
  }
};
