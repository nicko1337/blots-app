import type Circle from "~/core/data/immutable/art/Circle";
import type Color from "~/core/data/immutable/art/Color";
import type Point from "~/core/data/immutable/art/Point";
import type PrimaryShapeSelection from "~/core/data/immutable/composer/PrimaryShapeSelection";

export type SelectShapeAction = {
  type: "select-shape",
  shape: Circle,
  offset: Point,
  mode: typeof PrimaryShapeSelection['prototype']['mode'],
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
