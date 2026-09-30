import type Circle from "~/core/data/immutable/art/Circle";
import type Color from "~/core/data/immutable/art/Color";
import type Point from "~/core/data/immutable/art/Point";
import type { DrawingContext } from "../../types";

export type SetMutCtxAction = {
  type: "set-mut-ctx",
  mutCtx: DrawingContext|null,
};

export type AddShapeAction = {
  type: "add-shape",
  shape: Circle,
};

export type TransformCurrentShapeAction = {
  type: "transform-current-shape",
  point: Point,
  radius: number,
};

export type RecolorCurrentShapeAction = {
  type: "recolor-current-shape",
  color: Color,
};

export type RemoveCurrentShapeAction = {
  type: "remove-current-shape",
};

export type Action =
  SetMutCtxAction |
  AddShapeAction |
  TransformCurrentShapeAction |
  RecolorCurrentShapeAction |
  RemoveCurrentShapeAction;
