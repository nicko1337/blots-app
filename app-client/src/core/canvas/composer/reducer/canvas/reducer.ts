import PrimaryBlotSelection from "~/core/data/immutable/composer/primaryBlotSelection";
import State from "~/core/data/immutable/composer/state";
import Point from "~/core/data/immutable/math/point";
import { Circle } from "~/core/data/immutable/viz/shape";
import { withPushed, withRemoved, withReplaced } from "~/core/data/utils/arrayUtils";
import { getDistanceFromPoints } from "../../utils";
import * as actions from "./actions";

export function reduce(state: State<any>, action: actions.Action): State<any> {
  switch(action.type) {
    case "activate-current-shape":
      if(!state.sel.primaryBlot || state.sel.primaryBlot.seniority !== "pending") {
        return state;
      }

      return state
        .withSel(
          state.sel.withPrimaryBlot(
            state.sel.primaryBlot.withSeniority("fresh")
          )
        )
        .withArt(
          state.art.withBlots(
            withPushed(state.art.blots, state.sel.primaryBlot.blot)
          )
        );

    case "deselect-all":
      return state.withSel(
        state.sel
          .withTouchStartPoint(null)
          .withTouchEndPoint(null)
          .withPrimaryBlot(null)
      );

    case "deselect-current-shape":
      return state.withSel(state.sel.withPrimaryBlot(null));

    case "recolor-current-shape": {
      if(!state.sel.primaryBlot) {
        return state;
      }

      const { blot } = state.sel.primaryBlot;

      if(blot.blot.shape instanceof Circle) {
        const newBlot = blot.withBlot(blot.blot.withFill(action.color));

        return state
          .withArt(
            state.art.withBlots(
              withReplaced(
                state.art.blots,
                state.sel.primaryBlot.blot,
                newBlot
              )
            )
          )
          .withSel(
            state.sel.withPrimaryBlot(
              state.sel.primaryBlot.withBlot(newBlot)
            )
          );
      } else {
        console.warn("Unrecognized shape: %o", blot.blot.shape);
      }
    }

    case "remove-current-shape":
      if(!state.sel.primaryBlot) {
        return state;
      }

      return state
        .withArt(
          state.art.withBlots(
            withRemoved(
              state.art.blots,
              state.sel.primaryBlot.blot
            )
          )
        )
        .withSel(state.sel.withPrimaryBlot(null));

    case "select-shape":
      return state.withSel(
        state.sel.withPrimaryBlot(
          new PrimaryBlotSelection(
            action.offset,
            action.mode,
            action.blot,
            state.art.blots.includes(action.blot) ? "historic" : "pending"
          )
        )
      );

    case "transform-current-shape": {
      if(!state.sel.primaryBlot) {
        return state;
      }

      let { blot, offset } = state.sel.primaryBlot;

      switch(state.sel.primaryBlot.mode) {
        case "idle":
          return state;
        case "size":
          // TODO accommodate for offset so radius doesnt snap
          if(blot.blot.shape instanceof Circle) {
            let dist = getDistanceFromPoints(action.point, blot.origin);
            blot = blot.withBlot(
              blot.blot.withShape(
                blot.blot.shape.withRadius(dist)
              )
            );
          } else {
            console.warn("Unrecognized shape: %o", blot.blot.shape);
          }

          break;
        case "translate":
          blot = blot.withOrigin(Point.from(
            action.point.x - offset.x,
            action.point.y - offset.y
          ));

          break;
      }

      return state
        .withArt(
          state.art.withBlots(
            withReplaced(
              state.art.blots,
              state.sel.primaryBlot.blot,
              blot
            )
          )
        )
        .withSel(
          state.sel.withPrimaryBlot(
            state.sel.primaryBlot.withBlot(blot)
          )
        );
    }

    default:
      // Ensure all actions have cases
      let _: never = action; // Type checker
      throw new Error("Unreachable"); // Runtime
  }
};
