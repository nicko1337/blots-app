import State from "~/core/data/immutable/composer/State";
import * as superActions from "../canvas/actions";
import { reduce as superReduce } from "../canvas/reducer";
import * as actions from "./actions";
import Circle from "~/core/data/immutable/art/Circle";
import Color from "~/core/data/immutable/art/Color";
import { withPushed, withReplaced } from "~/core/data/utils/arrayUtils";
import { getNormalPointFromPointerEvent } from "./utils";
import { ACTIVATION_RADIUS_UNITS, MIN_RADIUS_UNITS } from "./constants";

export function reduce(state: State, action: actions.Action) {
  switch(action.type) {
    case "key-up":
      switch(action.event.key) {
        case "Escape":
          if(state.sel.touchStartPoint) {
            return state.withSel(
              state.sel
                .withTouchStartPoint(null)
                .withShape(null)
            )
          }
      }

      return state;
    case "touch-start":
      let pt = getNormalPointFromPointerEvent(state.pipeline!.vizTransform, action.event);
      const TEMP_COLORS = [ "#ff0080", "#ffff80", "#00ff80", "#8000ff" ];
      let shape = new Circle(
        pt.clone(),
        ACTIVATION_RADIUS_UNITS, // Visual hint for activation
        new Color(TEMP_COLORS[state.canvas.shapes.length % TEMP_COLORS.length]),
      );

      action.event.preventDefault();
      return state.withSel(
        state.sel
          .withTouchStartPoint(pt.clone())
          .withIsActivated(false)
          .withShape(shape)
      );
    case "touch-move":
      action.event.preventDefault();

      if(state.sel.touchStartPoint && state.sel.shape) {
        let pt = getNormalPointFromPointerEvent(state.pipeline!.vizTransform, action.event);
        let distSq = (state.sel.shape.point.x - pt.x)**2 + (state.sel.shape.point.y - pt.y)**2;

        if(!state.sel.isActivated) {
          if(distSq >= ACTIVATION_RADIUS_UNITS**2) {
            return state
              .withSel(state.sel.withIsActivated(true))
              .withCanvas(
                state.canvas.withShapes(
                  withPushed(state.canvas.shapes, state.sel.shape)
                )
              );
          }
        } else {
          // TODO enforce min radius px
          let newRadius = Math.max(MIN_RADIUS_UNITS, Math.sqrt(distSq));
          let newShape = state.sel.shape.withRadius(newRadius);

          return state
            .withCanvas(
              state.canvas.withShapes(
                withReplaced(state.canvas.shapes, state.sel.shape, newShape)
              )
            )
            .withSel(
              state.sel.withShape(newShape)
            )
        }
      }

      return state;
    case "touch-cancel":
    case "touch-end":
      action.event.preventDefault();

      if(!state.sel.touchStartPoint) {
        return state;
      }

      // TODO select nearby shape
      return state.withSel(
        state.sel
          .withTouchStartPoint(null)
          .withShape(null)
      );
    case "key-down":
    case "key-press":
      return state;
    default:
      // Ensure all actions have cases
      let superAction: superActions.Action = action; // Type checker
      return superReduce(state, superAction);
  }
};
