import { point } from "~/lexicons/app/blots/math";
import Point from "../../immutable/math/point";
import Parser from "../Parser";
import { FloatParser } from "./float";

export default class PointParser extends Parser<Point, point.Main> {
  serialize(x: Point): point.Main {
    const floatParser = new FloatParser();

    return {
      x: floatParser.serialize(x.xField),
      y: floatParser.serialize(x.yField),
    };
  }

  deserialize(x: point.Main): Point {
    x = point.main.parse(x);

    const floatParser = new FloatParser();

    return new Point(
      floatParser.deserialize(x.x),
      floatParser.deserialize(x.y),
    );
  }
};
