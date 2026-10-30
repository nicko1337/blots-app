import State from "~/core/data/immutable/composer/State";
import * as actions from "./actions";
import { withPushed, withRemoved, withReplaced } from "~/core/data/utils/arrayUtils";
import Circle from "~/core/data/immutable/art/Circle";
import PrimaryShapeSelection from "~/core/data/immutable/composer/PrimaryShapeSelection";
import Point from "~/core/data/immutable/art/Point";
import { getDistanceFromPoints } from "../../utils";

export function reduce(state: State<any>, action: actions.Action): State<any> {
  switch(action.type) {
    case "activate-current-shape":
      if(!state.sel.primaryShape || state.sel.primaryShape.seniority !== "pending") {
        return state;
      }

      return state
        .withSel(
          state.sel.withPrimaryShape(
            state.sel.primaryShape.withSeniority("fresh")
          )
        )
        .withCanvas(
          state.canvas.withShapes(
            withPushed(state.canvas.shapes, state.sel.primaryShape.shape)
          )
        );

    case "deselect-all":
      return state.withSel(
        state.sel
          .withTouchStartPoint(null)
          .withTouchEndPoint(null)
          .withPrimaryShape(null)
      );

    case "deselect-current-shape":
      return state.withSel(state.sel.withPrimaryShape(null));

    case "recolor-current-shape": {
      if(!state.sel.primaryShape) {
        return state;
      }

      const { shape } = state.sel.primaryShape;

      if(shape.value instanceof Circle) {
        const newShape = shape.withValue(shape.value.withColor(action.color));

        return state
          .withCanvas(
            state.canvas.withShapes(
              withReplaced(
                state.canvas.shapes,
                state.sel.primaryShape.shape,
                newShape
              )
            )
          )
          .withSel(
            state.sel.withPrimaryShape(
              state.sel.primaryShape.withShape(newShape)
            )
          );
      } else {
        console.warn("Unrecognized shape: %o", shape);
      }
    }

    case "remove-current-shape":
      if(!state.sel.primaryShape) {
        return state;
      }

      return state
        .withCanvas(
          state.canvas.withShapes(
            withRemoved(
              state.canvas.shapes,
              state.sel.primaryShape.shape
            )
          )
        )
        .withSel(state.sel.withPrimaryShape(null));

    case "select-shape":
      return state.withSel(
        state.sel.withPrimaryShape(
          new PrimaryShapeSelection(
            action.offset,
            action.mode,
            action.shape,
            state.canvas.shapes.includes(action.shape) ? "historic" : "pending"
          )
        )
      );

    case "transform-current-shape": {
      if(!state.sel.primaryShape) {
        return state;
      }

      let { shape, offset } = state.sel.primaryShape;

      switch(state.sel.primaryShape.mode) {
        case "idle":
          return state;
        case "size":
          // TODO accommodate for offset so radius doesnt snap
          if(shape.value instanceof Circle) {
            let dist = getDistanceFromPoints(action.point, shape.value.point);
            shape = shape.withValue(shape.value.withRadius(dist));
          } else {
            console.warn("Unrecognized shape: %o", shape);
          }

          break;
        case "translate":
          if(shape.value instanceof Circle) {
            shape = shape.withValue(shape.value.withPoint(Point.from(
              action.point.x - offset.x,
              action.point.y - offset.y
            )));
          } else {
            console.warn("Unrecognized shape: %o", shape);
          }
      }

      return state
        .withCanvas(
          state.canvas.withShapes(
            withReplaced(
              state.canvas.shapes,
              state.sel.primaryShape.shape,
              shape
            )
          )
        )
        .withSel(
          state.sel.withPrimaryShape(
            state.sel.primaryShape.withShape(shape)
          )
        );
    }

    default:
      // Ensure all actions have cases
      let _: never = action; // Type checker
      throw new Error("Unreachable"); // Runtime
  }
};
