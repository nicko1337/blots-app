import State from "~/core/data/immutable/composer/State";
import * as actions from "./actions";
import { withPushed, withRemoved, withReplaced } from "~/core/data/utils/arrayUtils";
import type Circle from "~/core/data/immutable/art/Circle";

export function reduce(state: State<any>, action: actions.Action): State<any> {
  let newShape: Circle; // Used by multiple cases

  switch(action.type) {
    case "activate-current-shape":
      if(state.sel.isActivated || !state.sel.shape) {
        return state;
      }

      return state
        .withSel(state.sel.withIsActivated(true))
        .withCanvas(
          state.canvas.withShapes(
            withPushed(state.canvas.shapes, state.sel.shape)
          )
        );

    case "deselect-all":
      return state.withSel(
        state.sel
          .withTouchStartPoint(null)
          .withShape(null)
      );

    case "recolor-current-shape":
      if(!state.sel.shape) {
        return state;
      }

      newShape = state.sel.shape.withColor(action.color);

      return state
        .withCanvas(
          state.canvas.withShapes(
            withReplaced(
              state.canvas.shapes,
              state.sel.shape,
              newShape
            )
          )
        )
        .withSel(state.sel.withShape(newShape));

    case "remove-current-shape":
      if(!state.sel.shape) {
        return state;
      }

      return state
        .withCanvas(
          state.canvas.withShapes(
            withRemoved(
              state.canvas.shapes,
              state.sel.shape
            )
          )
        )
        .withSel(state.sel.withShape(null));

    case "select-shape":
      return state.withSel(
        state.sel
          .withIsActivated(state.canvas.shapes.includes(action.shape))
          .withShape(action.shape)
      );

    case "transform-current-shape":
      if(!state.sel.shape) {
        return state;
      }

      newShape = state.sel.shape
        .withPoint(action.point)
        .withRadius(action.radius);

      return state
        .withCanvas(
          state.canvas.withShapes(
            withReplaced(
              state.canvas.shapes,
              state.sel.shape,
              newShape
            )
          )
        )
        .withSel(
          state.sel.withShape(newShape)
        );

    default:
      // Ensure all actions have cases
      let _: never = action; // Type checker
      throw new Error("Unreachable"); // Runtime
  }
};
