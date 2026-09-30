import State from "~/core/data/immutable/composer/State";
import * as actions from "./actions";
import Circle from "~/core/data/immutable/art/Circle";
import Color from "~/core/data/immutable/art/Color";
import { reduce as superReduce } from "../canvas/reducer";
import { getNormalPointFromPointerEvent } from "./utils";
import { ACTIVATION_RADIUS, MIN_RADIUS_NORM, MIN_RADIUS_PX, type Unit } from "./lengths";
import Pipeline from "~/core/data/immutable/composer/Pipeline";
import ZoomTransform from "~/core/data/immutable/art/ZoomTransform";
import Metrics from "~/core/data/immutable/composer/Metrics";
import type Transform from "~/core/data/immutable/art/Transform";

export function reduce(state: State<Unit>, action: actions.Action) {
  switch(action.type) {
    case "key-up":
      switch(action.event.key) {
        case "Escape":
          return superReduce(state, { type: "deselect-all" });
        default:
          return state;
      }
    case "touch-start":
      let pt = getNormalPointFromPointerEvent(state.pipeline!.vizTransform, action.event);
      const TEMP_COLORS = [ "#ff0080", "#ffff80", "#00ff80", "#8000ff" ];
      let shape = new Circle(
        pt.clone(),
        state.metrics.transformGlobalLengthToLocal(ACTIVATION_RADIUS), // Visual hint for activation
        new Color(TEMP_COLORS[state.canvas.shapes.length % TEMP_COLORS.length]),
      );

      action.event.preventDefault();
      return superReduce(
        state.withSel(state.sel.withTouchStartPoint(pt)),
        { type: "select-shape", shape }
      );
    case "touch-move":
      action.event.preventDefault();

      if(state.sel.touchStartPoint && state.sel.shape) {
        let pt = getNormalPointFromPointerEvent(state.pipeline!.vizTransform, action.event);
        let distSq = (state.sel.shape.point.x - pt.x)**2 + (state.sel.shape.point.y - pt.y)**2;

        if(!state.sel.isActivated) {
          if(distSq >= state.metrics.transformGlobalLengthToLocal(ACTIVATION_RADIUS)**2) {
            return superReduce(state, { type: "activate-current-shape" });
          }
        } else {
          let newRadius = Math.max(
            state.metrics.transformGlobalLengthToLocal(MIN_RADIUS_NORM),
            state.metrics.transformGlobalLengthToLocal(MIN_RADIUS_PX),
            Math.sqrt(distSq)
          );

          return superReduce(state, {
            type: "transform-current-shape",
            radius: newRadius,
            point: state.sel.shape.point,
          });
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
    case "set-mut-ctx":
      if(!action.mutCtx) {
        return state.withPipeline(null);
      }

      let bcr = action.mutCtx.canvas.getBoundingClientRect();
      let plTf = new ZoomTransform(bcr.width);
      let mTfs = new Map<Unit, Transform>();
      mTfs.set("px", plTf);
      mTfs.set("normalized", new ZoomTransform(1));
      return state
        .withPipeline(new Pipeline(
          action.mutCtx,
          plTf,
        ))
        .withMetrics(Metrics.fromTransforms(mTfs));
    // Unimplemented
    case "key-down":
    case "key-press":
      return state;
    default:
      // Ensure all actions have cases
      let _: never = action; // Type checker
      throw new Error("Unhandled action!"); // Runtime
  }
};
