import State from "~/core/data/immutable/composer/State";
import * as superActions from "../canvas/actions";
import { reduce as superReduce } from "../canvas/reducer";
import * as actions from "./actions";
import Circle from "~/core/data/immutable/art/Circle";
import Color from "~/core/data/immutable/art/Color";
import { withPushed } from "~/core/data/utils/arrayUtils";
import { getNormalPointFromPointerEvent } from "./utils";

export function reduce(state: State, action: actions.Action) {
  switch(action.type) {
    case "touch-start":
      action.event.preventDefault();
      return state.withSel(
        state.sel.withPoint(
          getNormalPointFromPointerEvent(state.mutCtx!, action.event)
        )
      );
    case "touch-cancel":
      action.event.preventDefault();

      if(!state.sel.point) {
        return state;
      }

      return state.withSel(state.sel.withPoint(null));
    case "touch-end":
      action.event.preventDefault();

      if(!state.sel.point) {
        return state;
      }

      const TEMP_COLORS = [ "#ff0080", "#ffff80", "#00ff80", "#8000ff" ];

      let shape = new Circle(
        state.sel.point.clone(),
        0.15,
        new Color(TEMP_COLORS[state.canvas.shapes.length % TEMP_COLORS.length]),
      );

      return new State(
        state.canvas.withShapes(
          withPushed(
            state.canvas.shapes,
            shape
          )
        ),
        state.sel.withShape(shape),
        state.mutCtx,
      );
    case "key-down":
    case "key-press":
    case "key-up":
    case "touch-move":
      return state;
    default:
      // Ensure all actions have cases
      let superAction: superActions.Action = action; // Type checker
      return superReduce(state, superAction);
  }
};
