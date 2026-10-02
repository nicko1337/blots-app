import State from "~/core/data/immutable/composer/State";
import * as actions from "./actions";
import Circle from "~/core/data/immutable/art/Circle";
import Color from "~/core/data/immutable/art/Color";
import { reduce as superReduce } from "../canvas/reducer";
import { getNextShapeIndexAbove, getNextShapeIndexBelow, getNormalPointFromPointerEvent } from "./utils";
import { ACTIVATION_RADIUS, MIN_RADIUS_NORM, MIN_RADIUS_PX, SELECTION_FUZZ, type Unit } from "./lengths";
import Pipeline from "~/core/data/immutable/composer/Pipeline";
import ZoomTransform from "~/core/data/immutable/art/ZoomTransform";
import Metrics from "~/core/data/immutable/composer/Metrics";
import type Transform from "~/core/data/immutable/art/Transform";
import Point from "~/core/data/immutable/art/Point";
import { getDistanceFromPoints } from "../../utils";

export function reduce(state: State<Unit>, action: actions.Action) {
  switch(action.type) {
    case "key-up":
      switch(action.event.key) {
        case "Delete":
          return superReduce(state, { type: "remove-current-shape" });
        case "Escape":
          if(state.sel.primaryShape?.seniority === "fresh") {
            state = superReduce(state, { type: "remove-current-shape" });
          }

          return superReduce(state, { type: "deselect-all" });
        case "ArrowDown":
          if(state.sel.touchEndPoint) {
            let currShapeIdx =
              state.sel.primaryShape ?
                state.canvas.shapes.indexOf(state.sel.primaryShape.shape) :
                -1; // To loop back around
            let nextShapeIdx = getNextShapeIndexBelow(
              state.canvas.shapes,
              state.sel.touchEndPoint,
              state.metrics.transformGlobalLengthToLocal(SELECTION_FUZZ),
              currShapeIdx === -1 ? state.canvas.shapes.length : currShapeIdx
            );

            if(nextShapeIdx === -1) {
              return superReduce(state, { type: "deselect-current-shape" });
            } else {
              return superReduce(state, {
                type: "select-shape",
                shape: state.canvas.shapes[nextShapeIdx],
                offset: Point.from(0, 0),
                mode: "idle",
              });
            }
          }

          return state;
        case "ArrowUp":
          if(state.sel.touchEndPoint) {
            let currShapeIdx =
              state.sel.primaryShape ?
                state.canvas.shapes.indexOf(state.sel.primaryShape.shape) :
                -1; // To loop back around
            let nextShapeIdx = getNextShapeIndexAbove(
              state.canvas.shapes,
              state.sel.touchEndPoint,
              state.metrics.transformGlobalLengthToLocal(SELECTION_FUZZ),
              currShapeIdx // Can be -1
            );

            if(nextShapeIdx === state.canvas.shapes.length) {
              return superReduce(state, { type: "deselect-current-shape" });
            } else {
              return superReduce(state, {
                type: "select-shape",
                shape: state.canvas.shapes[nextShapeIdx],
                offset: Point.from(0, 0),
                mode: "idle",
              });
            }
          }

          return state;
        default:
          // console.log(action.event.key);
          return state;
      }

    case "pointer-down":
      try {
        // Doesn't need to be released when the pointer events end or cancel
        // TODO this is not pure
        state.pipeline!.mutCtx.canvas.setPointerCapture(action.event.pointerId);
      } catch(err) {
        // Empty
      }

      let pt = getNormalPointFromPointerEvent(state.pipeline!.vizTransform, action.event);
      state = state.withSel(state.sel.withTouchStartPoint(pt));

      if(state.sel.primaryShape) {
        let { shape } = state.sel.primaryShape;
        let dist = getDistanceFromPoints(pt, shape.point);
        let fuzz = state.metrics.transformGlobalLengthToLocal(SELECTION_FUZZ);

        if(dist <= shape.radius + fuzz) {
          return superReduce(state, {
            type: "select-shape",
            shape,
            offset: Point.from(pt.x - shape.point.x, pt.y - shape.point.y),
            mode: (dist >= shape.radius - fuzz) ? "size" : "translate",
          });
        }
      }

      const TEMP_COLORS = [ "#ff0080", "#ffff80", "#00ff80", "#8000ff" ];
      let shape = Circle.from(
        pt.clone(),
        state.metrics.transformGlobalLengthToLocal(ACTIVATION_RADIUS), // Visual hint for activation
        new Color(TEMP_COLORS[state.canvas.shapes.length % TEMP_COLORS.length]),
      );

      return superReduce(state, {
        type: "select-shape",
        shape,
        offset: Point.from(0, 0),
        mode: "size",
      });

    case "pointer-move":
      if(state.sel.primaryShape) {
        let pt = getNormalPointFromPointerEvent(state.pipeline!.vizTransform, action.event);

        if(state.sel.primaryShape.seniority === "pending") {
          let dist = getDistanceFromPoints(state.sel.primaryShape.shape.point, pt);

          if(dist >= state.metrics.transformGlobalLengthToLocal(ACTIVATION_RADIUS)) {
            return superReduce(state, { type: "activate-current-shape" });
          }
        } else {
          return superReduce(state, {
            type: "transform-current-shape",
            point: pt,
          });
        }
      }

      return state;

    case "pointer-cancel":
      return superReduce(state, { type: "deselect-all" });

    case "pointer-up":
      if(!state.sel.touchStartPoint) {
        return state;
      } else {
        let pt = getNormalPointFromPointerEvent(state.pipeline!.vizTransform, action.event);
        state = state.withSel(
          state.sel
            .withTouchStartPoint(null)
            .withTouchEndPoint(pt)
        );

        if(state.sel.primaryShape) {
          if(state.sel.primaryShape.seniority === "pending") {
            // Select shape at point
            let fuzz = state.metrics.transformGlobalLengthToLocal(SELECTION_FUZZ); // Make sure this matches arrow key handlers
            let selShapeIdx = getNextShapeIndexBelow(state.canvas.shapes, pt, fuzz);

            if(selShapeIdx !== -1) {
              let selShape = state.canvas.shapes[selShapeIdx];

              return superReduce(state, {
                type: "select-shape",
                shape: selShape,
                offset: Point.from(pt.x - selShape.point.x, pt.y - selShape.point.y),
                mode: "idle",
              });
            }
          }
        }

        return superReduce(state, { type: "deselect-all" });
      }

    case "set-mut-ctx":
      // TODO this is not pure
      if(!action.mutCtx) {
        return state.withPipeline(null);
      }

      let vizSize = action.mutCtx.canvas.getBoundingClientRect().width;
      let drawSize = vizSize * devicePixelRatio;
      let plTf = new ZoomTransform(vizSize);
      let mTfs = new Map<Unit, Transform>();
      mTfs.set("px", plTf);
      mTfs.set("normalized", new ZoomTransform(1));
      action.mutCtx.canvas.width = drawSize;
      action.mutCtx.canvas.height = drawSize;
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
