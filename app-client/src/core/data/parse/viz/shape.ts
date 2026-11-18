import type { $Typed, Unknown$TypedObject } from "@atproto/lex";
import { shape } from "~/lexicons/app/blots/viz";
import { FloatConverter } from "../../field/math/float";
import { Circle, DummyShape, type Shape } from "../../immutable/viz/shape";
import Parser from "../Parser";

export type CanonShape = $Typed<shape.Circle> | Unknown$TypedObject;

export default class ShapeParser extends Parser<Shape, CanonShape> {
  serialize(x: Shape): CanonShape {
    if(x instanceof Circle) {
      const circleParser = new CircleParser();

      return {
        $type: "app.blots.viz.shape#circle",
        ...circleParser.serialize(x),
      };
    } else if(x instanceof DummyShape) {
      throw new Error();
    }

    const _: never = x;
    throw new TypeError(`Unrecognized shape (rep): ${x}`);
  }

  deserialize(x: CanonShape): Shape {
    if(shape.circle.isTypeOf(x)) {
      const circleParser = new CircleParser();
      return circleParser.deserialize(x);
    }

    throw new TypeError(`Unrecognized shape (canon): ${x.$type}`);
  }
};

export class CircleParser extends Parser<Circle, shape.Circle> {
  serialize(x: Circle): shape.Circle {
    const floatConv = new FloatConverter();

    return {
      radius: floatConv.toCanon(x.radiusField),
    };
  }

  deserialize(x: shape.Circle): Circle {
    x = shape.circle.parse(x);

    const floatConv = new FloatConverter();

    return new Circle(
      floatConv.fromCanon(x.radius),
    );
  }
};
