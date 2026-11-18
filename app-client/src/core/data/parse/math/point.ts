import { point } from "~/lexicons/app/blots/math";
import { FloatConverter } from "../../field/math/float";
import Point from "../../immutable/math/point";
import Parser from "../Parser";

export default class PointParser extends Parser<Point, point.Main> {
  serialize(x: Point): point.Main {
    const floatConv = new FloatConverter();

    return {
      x: floatConv.toCanon(x.xField),
      y: floatConv.toCanon(x.yField),
    };
  }

  deserialize(x: point.Main): Point {
    x = point.main.parse(x);

    const floatConv = new FloatConverter();

    return new Point(
      floatConv.fromCanon(x.x),
      floatConv.fromCanon(x.y),
    );
  }
};
