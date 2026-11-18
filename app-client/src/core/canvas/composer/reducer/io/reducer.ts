import Metrics from "~/core/data/immutable/composer/metrics";
import Pipeline from "~/core/data/immutable/composer/pipeline";
import State from "~/core/data/immutable/composer/state";
import Point from "~/core/data/immutable/math/point";
import type Transform from "~/core/data/immutable/math/transform";
import { ZoomTransform } from "~/core/data/immutable/math/transform";
import { PlacedBlot } from "~/core/data/immutable/viz/art";
import Blot from "~/core/data/immutable/viz/blot";
import Srgb8 from "~/core/data/immutable/viz/color";
import { Circle } from "~/core/data/immutable/viz/shape";
import ArtParser from "~/core/data/parse/viz/art";
import { getDistanceFromPoints } from "../../utils";
import { reduce as superReduce } from "../canvas/reducer";
import * as actions from "./actions";
import { ACTIVATION_RADIUS, MIN_RADIUS_NORM, MIN_RADIUS_PX, SELECTION_FUZZ, type Unit } from "./lengths";
import { getNextBlotIndexAbove, getNextBlotIndexBelow, getNormalPointFromPointerEvent } from "./utils";

export function reduce(state: State<Unit>, action: actions.Action) {
  switch(action.type) {
    case "key-up":
      switch(action.event.key) {
        case "Delete":
          return superReduce(state, { type: "remove-current-shape" });
        case "Escape":
          if(state.sel.primaryBlot?.seniority === "fresh") {
            state = superReduce(state, { type: "remove-current-shape" });
          }

          return superReduce(state, { type: "deselect-all" });
        case "ArrowDown":
          if(state.sel.touchEndPoint) {
            let currShapeIdx =
              state.sel.primaryBlot ?
                state.art.blots.indexOf(state.sel.primaryBlot.blot) :
                -1; // To loop back around
            let nextShapeIdx = getNextBlotIndexBelow(
              state.art.blots,
              state.sel.touchEndPoint,
              state.metrics.transformGlobalLengthToLocal(SELECTION_FUZZ),
              currShapeIdx === -1 ? state.art.blots.length : currShapeIdx
            );

            if(nextShapeIdx === -1) {
              return superReduce(state, { type: "deselect-current-shape" });
            } else {
              return superReduce(state, {
                type: "select-shape",
                blot: state.art.blots[nextShapeIdx],
                offset: Point.from(0, 0),
                mode: "idle",
              });
            }
          }

          return state;
        case "ArrowUp":
          if(state.sel.touchEndPoint) {
            let currShapeIdx =
              state.sel.primaryBlot ?
                state.art.blots.indexOf(state.sel.primaryBlot.blot) :
                -1; // To loop back around
            let nextShapeIdx = getNextBlotIndexAbove(
              state.art.blots,
              state.sel.touchEndPoint,
              state.metrics.transformGlobalLengthToLocal(SELECTION_FUZZ),
              currShapeIdx // Can be -1
            );

            if(nextShapeIdx === state.art.blots.length) {
              return superReduce(state, { type: "deselect-current-shape" });
            } else {
              return superReduce(state, {
                type: "select-shape",
                blot: state.art.blots[nextShapeIdx],
                offset: Point.from(0, 0),
                mode: "idle",
              });
            }
          }

          return state;
        case "`":
          // DEBUG
          const artParser = new ArtParser();

          console.log(
            "%o -> %o -> %o",
            state.art,
            artParser.serialize(state.art),
            artParser.deserialize(artParser.serialize(state.art)),
          );

          return state;
        default:
          console.log(action.event.key);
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

      if(state.sel.primaryBlot) {
        let { blot } = state.sel.primaryBlot;

        if(blot.blot.shape instanceof Circle) {
          let circle = blot.blot.shape;
          let dist = getDistanceFromPoints(pt, blot.origin);
          let fuzz = state.metrics.transformGlobalLengthToLocal(SELECTION_FUZZ);

          if(dist <= circle.radius + fuzz) {
            return superReduce(state, {
              type: "select-shape",
              blot,
              offset: Point.from(pt.x - blot.origin.x, pt.y - blot.origin.y),
              mode: (dist >= circle.radius - fuzz) ? "size" : "translate",
            });
          }
        } else {
          console.warn("Unrecognized shape: %o", blot.blot.shape);
        }
      }

      const TEMP_COLORS = [ 0xff0080, 0xffff80, 0x00ff80, 0x8000ff ];
      let blot = new PlacedBlot(
        Blot.from(
          Circle.from(
            state.metrics.transformGlobalLengthToLocal(ACTIVATION_RADIUS), // Visual hint for activation
          ),
          new Srgb8(TEMP_COLORS[state.art.blots.length % TEMP_COLORS.length]),
        ),
        pt.clone(),
      );

      return superReduce(state, {
        type: "select-shape",
        blot,
        offset: Point.from(0, 0),
        mode: "size",
      });

    case "pointer-move":
      if(state.sel.primaryBlot) {
        let pt = getNormalPointFromPointerEvent(state.pipeline!.vizTransform, action.event);

        if(state.sel.primaryBlot.seniority === "pending") {
          const { blot } = state.sel.primaryBlot;

          if(blot.blot.shape instanceof Circle) {
            let dist = getDistanceFromPoints(blot.origin, pt);

            if(dist >= state.metrics.transformGlobalLengthToLocal(ACTIVATION_RADIUS)) {
              return superReduce(state, { type: "activate-current-shape" });
            }
          } else {
            console.warn("Unrecognized shape: %o", blot.blot.shape);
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

        if(state.sel.primaryBlot) {
          if(state.sel.primaryBlot.seniority === "pending") {
            // Select shape at point
            let fuzz = state.metrics.transformGlobalLengthToLocal(SELECTION_FUZZ); // Make sure this matches arrow key handlers
            let selBlotIdx = getNextBlotIndexBelow(state.art.blots, pt, fuzz);

            if(selBlotIdx !== -1) {
              let selBlot = state.art.blots[selBlotIdx];

              if(selBlot.blot.shape instanceof Circle) {
                return superReduce(state, {
                  type: "select-shape",
                  blot: selBlot,
                  offset: Point.from(pt.x - selBlot.origin.x, pt.y - selBlot.origin.y),
                  mode: "idle",
                });
              } else {
                console.warn("Unrecognized shape: %o", selBlot.blot.shape);
              }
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
