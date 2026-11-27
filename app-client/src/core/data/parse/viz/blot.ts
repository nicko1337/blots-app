import { blot } from "~/lexicons/app/blots/viz";
import Blot from "../../immutable/viz/Blot";
import Parser from "../Parser";
import PointParser from "../math/point";
import FillParser from "./fill";
import ShapeParser from "./shape";

export default class BlotParser extends Parser<Blot, blot.Main> {
  serialize(x: Blot): blot.Main {
    const fillParser = new FillParser();
    const pointParser = new PointParser();
    const shapeParser = new ShapeParser();

    return {
      origin: pointParser.serialize(x.origin),
      shape: shapeParser.serialize(x.shape),
      fill: fillParser.serialize(x.fillField),
    };
  }

  deserialize(x: blot.Main): Blot {
    x = blot.main.parse(x);

    const fillParser = new FillParser();
    const pointParser = new PointParser();
    const shapeParser = new ShapeParser();

    return new Blot(
      pointParser.deserialize(x.origin),
      shapeParser.deserialize(x.shape),
      fillParser.deserialize(x.fill),
    );
  }
};
