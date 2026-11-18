import { blot } from "~/lexicons/app/blots/viz";
import FillConverter from "../../field/viz/fill";
import Blot from "../../immutable/viz/blot";
import Parser from "../Parser";
import PointParser from "../math/point";
import ShapeParser from "./shape";

export default class BlotParser extends Parser<Blot, blot.Main> {
  serialize(x: Blot): blot.Main {
    const fillConv = new FillConverter();
    const pointParser = new PointParser();
    const shapeParser = new ShapeParser();

    return {
      origin: pointParser.serialize(x.origin),
      shape: shapeParser.serialize(x.shape),
      fill: fillConv.toCanon(x.fillField),
    };
  }

  deserialize(x: blot.Main): Blot {
    x = blot.main.parse(x);

    const fillConv = new FillConverter();
    const pointParser = new PointParser();
    const shapeParser = new ShapeParser();

    return new Blot(
      pointParser.deserialize(x.origin),
      shapeParser.deserialize(x.shape),
      fillConv.fromCanon(x.fill),
    );
  }
};
