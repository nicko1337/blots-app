import State from "~/core/data/immutable/composer/State";
import * as actions from "./actions";
import { withPushed, withRemoved, withReplaced } from "~/core/data/utils/arrayUtils";
import type Circle from "~/core/data/immutable/art/Circle";
import PrimaryShapeSelection from "~/core/data/immutable/composer/PrimaryShapeSelection";
import Point from "~/core/data/immutable/art/Point";
import { getDistanceFromPoints } from "../../utils";

export function reduce(state: State<any>, action: actions.Action): State<any> {
  let newShape: Circle; // Used by multiple cases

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

    case "recolor-current-shape":
      if(!state.sel.primaryShape) {
        return state;
      }

      newShape = state.sel.primaryShape.shape.withColor(action.color);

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

    case "transform-current-shape":
      if(!state.sel.primaryShape) {
        return state;
      }

      let { shape, offset } = state.sel.primaryShape;

      switch(state.sel.primaryShape.mode) {
        case "idle":
          return state;
        case "size":
          // TODO accommodate for offset so radius doesnt snap
          {
            let dist = getDistanceFromPoints(action.point, shape.point);
            shape = shape.withRadius(dist);
          }
          break;
        case "translate":
          shape = shape.withPoint(Point.from(
            action.point.x - offset.x,
            action.point.y - offset.y
          ));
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

    default:
      // Ensure all actions have cases
      let _: never = action; // Type checker
      throw new Error("Unreachable"); // Runtime
  }
};
