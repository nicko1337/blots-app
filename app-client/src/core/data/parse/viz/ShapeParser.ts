import { shape } from "~/lexicons/app/blots/viz";
import Parser from "../Parser";
import Shape from "../../immutable/art/Shape";
import Circle from "../../immutable/art/Circle";
import { FloatConverter } from "../../field/math/FloatConverter";
import ColorConverter from "../../field/viz/ColorConverter";
import Point from "../../immutable/art/Point";

export default class ShapeParser extends Parser<Shape, shape.Main> {
  serialize(x: Shape): shape.Main {
    const colorConv = new ColorConverter();
    const floatConv = new FloatConverter();
    let value: shape.Main['value'];

    if(x.value instanceof Circle) {
      value = {
        $type: "app.blots.viz.shape#circle",
        x: floatConv.toCanon(x.value.point.xField),
        y: floatConv.toCanon(x.value.point.yField),
        radius: floatConv.toCanon(x.value.radiusField),
        color: colorConv.toCanon(x.value.colorField),
      }
    } else {
      throw new Error("Unrecognized shape!");
    }

    return {
      value,
    };
  }

  deserialize(x: shape.Main): Shape {
    const colorConv = new ColorConverter();
    const floatConv = new FloatConverter();
    let value: typeof Shape['prototype']['value'];

    x = shape.main.parse(x);

    if(shape.circle.isTypeOf(x.value)) {
        value = new Circle(
          new Point(
            floatConv.fromCanon(x.value.x),
            floatConv.fromCanon(x.value.y),
          ),
          floatConv.fromCanon(x.value.radius),
          colorConv.fromCanon(x.value.color),
        );
    } else {
      throw new Error(`Unrecognized shape value: ${x.value.$type}`);
    }

    return new Shape(value);
  }
};
