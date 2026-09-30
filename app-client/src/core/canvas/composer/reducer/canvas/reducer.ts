import State from "~/core/data/immutable/composer/State";
import * as actions from "./actions";
import { withPushed, withRemoved, withReplaced } from "~/core/data/utils/arrayUtils";
import Circle from "~/core/data/immutable/art/Circle";
import Pipeline from "~/core/data/immutable/composer/Pipeline";
import RectangleTransform from "~/core/data/immutable/art/RectangleTransform";

export function reduce(state: State, action: actions.Action): State {
  switch(action.type) {
    case "add-shape":
      return new State(
        state.canvas.withShapes(
          withPushed(
            state.canvas.shapes,
            action.shape
          )
        ),
        state.sel.withShape(action.shape),
        state.pipeline,
      );

    case "recolor-current-shape":
      if(!state.sel.shape) {
        return state;
      }

      return state.withCanvas(
        state.canvas.withShapes(
          withReplaced(
            state.canvas.shapes,
            state.sel.shape,
            state.sel.shape.withColor(action.color)
          )
        )
      );

    case "remove-current-shape":
      if(!state.sel.shape) {
        return state;
      }

      return new State(
        state.canvas.withShapes(
          withRemoved(
            state.canvas.shapes,
            state.sel.shape
          )
        ),
        state.sel.withShape(null),
        state.pipeline,
      );

    case "set-mut-ctx":
      if(!action.mutCtx) {
        return state.withPipeline(null);
      }

      let bcr = action.mutCtx.canvas.getBoundingClientRect();
      return state.withPipeline(new Pipeline(
        action.mutCtx,
        new RectangleTransform(bcr.width, bcr.height),
      ));

    case "transform-current-shape":
      if(!state.sel.shape) {
        return state;
      }

      return state.withCanvas(
        state.canvas.withShapes(
          withReplaced(
            state.canvas.shapes,
            state.sel.shape,
            new Circle(
              action.point,
              action.radius,
              state.sel.shape.color,
            )
          )
        )
      );

    default:
      // Ensure all actions have cases
      let _: never = action; // Type checker
      throw new Error("Unreachable"); // Runtime
  }
};
