import { art } from "~/lexicons/app/blots/viz";
import FillConverter from "../../field/viz/fill";
import Canvas, { PlacedBlot } from "../../immutable/viz/art";
import Parser from "../Parser";
import PointParser from "../math/point";
import BlotParser from "./blot";

export default class ArtParser extends Parser<Canvas, art.Main> {
  serialize(x: Canvas): art.Main {
    const placedBlotParser = new PlacedBlotParser();
    const fillConv = new FillConverter();

    return {
      blots: x.blots.map(b => placedBlotParser.serialize(b)),
      bgFill: fillConv.toCanon(x.bgFillField),
    };
  }

  deserialize(x: art.Main): Canvas {
    x = art.main.parse(x);

    const placedBlotParser = new PlacedBlotParser();
    const fillConv = new FillConverter();

    return new Canvas(
      fillConv.fromCanon(x.bgFill),
      x.blots.map(b => placedBlotParser.deserialize(b)),
    );
  }
};

export class PlacedBlotParser extends Parser<PlacedBlot, art.PlacedBlot> {
  serialize(x: PlacedBlot): art.PlacedBlot {
    const blotParser = new BlotParser();
    const pointParser = new PointParser();

    return {
      blot: blotParser.serialize(x.blot),
      origin: pointParser.serialize(x.origin),
    };
  }

  deserialize(x: art.PlacedBlot): PlacedBlot {
    x = art.placedBlot.parse(x);

    const blotParser = new BlotParser();
    const pointParser = new PointParser();

    return new PlacedBlot(
      blotParser.deserialize(x.blot),
      pointParser.deserialize(x.origin),
    );
  }
};
