import Canvas from "../../immutable/art/Canvas";
import { art } from "~/lexicons/app/blots/viz";
import Parser from "../Parser";
import ShapeParser from "./ShapeParser";
import ColorConverter from "../../field/viz/ColorConverter";

export default class ArtParser extends Parser<Canvas, art.Main> {
  serialize(x: Canvas): art.Main {
    const shapeParser = new ShapeParser();
    const colorConv = new ColorConverter();

    return {
      shapes: x.shapes.map(s => shapeParser.serialize(s)),
      bgColor: colorConv.toCanon(x.bgColorField),
    };
  }

  deserialize(x: art.Main): Canvas {
    const shapeParser = new ShapeParser();
    const colorConv = new ColorConverter();

    x = art.main.parse(x);

    return new Canvas(
      colorConv.fromCanon(x.bgColor),
      x.shapes.map(s => shapeParser.deserialize(s)),
    );
  }
};
