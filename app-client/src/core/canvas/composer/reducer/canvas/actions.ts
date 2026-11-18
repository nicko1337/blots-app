import type PrimaryBlotSelection from "~/core/data/immutable/composer/primaryBlotSelection";
import type Point from "~/core/data/immutable/math/point";
import type { PlacedBlot } from "~/core/data/immutable/viz/art";
import type Color from "~/core/data/immutable/viz/color";

export type SelectShapeAction = {
  type: "select-shape",
  blot: PlacedBlot,
  offset: Point,
  mode: typeof PrimaryBlotSelection['prototype']['mode'],
};

export type DeselectCurrentShapeAction = {
  type: "deselect-current-shape",
};

export type ActivateCurrentShapeAction = {
  type: "activate-current-shape",
};

export type TransformCurrentShapeAction = {
  type: "transform-current-shape",
  point: Point,
};

export type RecolorCurrentShapeAction = {
  type: "recolor-current-shape",
  color: Color,
};

export type RemoveCurrentShapeAction = {
  type: "remove-current-shape",
};

export type DeselectAllAction = {
  type: "deselect-all",
};

export type Action =
  SelectShapeAction |
  DeselectCurrentShapeAction |
  ActivateCurrentShapeAction |
  TransformCurrentShapeAction |
  RecolorCurrentShapeAction |
  RemoveCurrentShapeAction |
  DeselectAllAction;
