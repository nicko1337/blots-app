import Length from "~/core/data/immutable/composer/length";

export type Unit = "normalized" | "px";

type L = Length<Unit>;

export const OUTLINE_WIDTH: L = new Length("px", 2.0);

export const ACTIVATION_RADIUS: L = new Length("normalized", 0.05);

export const MIN_RADIUS_PX: L = new Length("px", 10.0);
export const MIN_RADIUS_NORM: L = new Length("normalized", 0.02);

export const SELECTION_FUZZ: L = new Length("px", 8.0);
