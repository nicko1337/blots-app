import type Srgb8 from "./color";

export type Fill = Srgb8 | DummyFill;

export type DummyFill = never;
