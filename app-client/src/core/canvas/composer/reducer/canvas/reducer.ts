import PrimaryBlotSelection from "~/core/data/immutable/composer/PrimaryBlotSelection";
import State from "~/core/data/immutable/composer/State";
import type SwatchColor from "~/core/data/immutable/composer/palette/SwatchColor";
import Point from "~/core/data/immutable/math/Point";
import type { Fill } from "~/core/data/immutable/viz/Fill";
import Circle from "~/core/data/immutable/viz/shape/Circle";
import { withPushed, withRemoved, withReplaced } from "~/core/data/utils/arrayUtils";
import { getDistanceFromPoints } from "../../utils";
import * as actions from "./actions";

export function reduce(state: State<any>, action: actions.Action): State<any> {
  switch(action.type) {
    case "activate-current-shape":
      if(!state.sel.primaryBlot || state.sel.primaryBlot.seniority !== "pending") {
        return state;
      }

      let fill: Fill;
      let { selColor, selSwatch } = state.sel.palette;

      if(selColor) {
        fill = selColor.fill;
      } else {
        let color: SwatchColor;

        if(!selSwatch) {
          selSwatch = state.sel.palette.swatches[0]!;
        }

        color = selSwatch.colors[0]!;
        state = state
          .withSel(
            state.sel.withPalette(
              state.sel.palette
                .withSelSwatch(selSwatch)
                .withSelColor(color)
            )
          );
        fill = color.fill;
      }


      state = state.withSel(
        state.sel.withPrimaryBlot(
          state.sel.primaryBlot!
            .withSeniority("fresh")
            .withBlot(
              state.sel.primaryBlot!.blot.withFill(fill)
            )
        )
      );

      return state
        .withArt(
          state.art.withBlots(
            withPushed(state.art.blots, state.sel.primaryBlot!.blot)
          )
        )
        .withIsDirty(true);

    case "add-swatch": {
      let swatch = action.swatch
        .withId(state.sel.nextSwatchId)
        .withColors(action.swatch.colors.map((c, i) => c.withId(state.sel.nextSwatchColorId + i)));

      if(action.select) {
        state = state.withSel(
          state.sel.withPalette(
            state.sel.palette.withSelSwatch(swatch)
          )
        );
      }

      // TODO don't call this reducer on init so we can set isDirty here
      return state
        .withSel(
          state.sel.withPalette(
            state.sel.palette.withSwatches(
              withPushed(state.sel.palette.swatches, swatch)
            )
          )
          .withNextSwatchId(state.sel.nextSwatchId + 1)
          .withNextSwatchColorId(state.sel.nextSwatchColorId + swatch.colors.length)
        );
    }

    case "add-color-to-swatch": {
      if(!state.sel.palette.swatches.includes(action.swatch)) {
        console.warn("Swatch not in palette: %o", action.swatch);
        return state;
      }

      let color = action.color.withId(state.sel.nextSwatchColorId);
      let swatch = action.swatch
        .withColors(
          withPushed(action.swatch.colors, color)
        );

      if(action.select) {
        state = state.withSel(
          state.sel.withPalette(
            state.sel.palette.withSelColor(color)
          )
        );
      }

      if(state.sel.palette.selSwatch === action.swatch) {
        state = state.withSel(
          state.sel.withPalette(
            state.sel.palette.withSelSwatch(swatch)
          )
        )
      }

      return state
        .withSel(
          state.sel.withPalette(
            state.sel.palette.withSwatches(
              withReplaced(
                state.sel.palette.swatches,
                action.swatch,
                swatch
              )
            )
          )
          .withNextSwatchColorId(color.id + 1)
        )
        .withIsDirty(true);
    }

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

      if(blot.shape instanceof Circle) {
        const newBlot = blot.withFill(action.color);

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
        console.warn("Unrecognized shape: %o", blot.shape);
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
      // TODO select color in palette if possible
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

    case "select-swatch":
      return state
        .withSel(
          state.sel.withPalette(
            state.sel.palette.withSelSwatch(action.swatch)
          )
        );

    case "select-swatch-color":
      return state
        .withSel(
          state.sel.withPalette(
            state.sel.palette.withSelColor(action.color)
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
          if(blot.shape instanceof Circle) {
            let dist = getDistanceFromPoints(action.point, blot.origin);
            blot = blot.withShape(
              blot.shape.withRadius(dist)
            );
          } else {
            console.warn("Unrecognized shape: %o", blot.shape);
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
