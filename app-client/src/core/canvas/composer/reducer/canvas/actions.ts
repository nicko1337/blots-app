import type Swatch from "~/core/data/immutable/composer/palette/Swatch";
import type SwatchColor from "~/core/data/immutable/composer/palette/SwatchColor";
import type PrimaryBlotSelection from "~/core/data/immutable/composer/PrimaryBlotSelection";
import type Point from "~/core/data/immutable/math/Point";
import type Blot from "~/core/data/immutable/viz/Blot";
import type Color from "~/core/data/immutable/viz/color/Srgb8";

export type SelectShapeAction = {
  type: "select-shape",
  blot: Blot,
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

export type AddSwatchAction = {
  type: "add-swatch",
  swatch: Swatch,
  select: boolean,
};

export type AddColorToSwatchAction = {
  type: "add-color-to-swatch",
  swatch: Swatch,
  color: SwatchColor,
  select: boolean,
};

export type SelectSwatchAction = {
  type: "select-swatch",
  swatch: Swatch|null,
};

export type SelectSwatchColorAction = {
  type: "select-swatch-color",
  color: SwatchColor|null,
};

export type Action =
  SelectShapeAction |
  DeselectCurrentShapeAction |
  ActivateCurrentShapeAction |
  TransformCurrentShapeAction |
  RecolorCurrentShapeAction |
  RemoveCurrentShapeAction |
  DeselectAllAction |
  AddSwatchAction |
  AddColorToSwatchAction |
  SelectSwatchAction |
  SelectSwatchColorAction;
