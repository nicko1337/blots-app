import type Srgb8 from "./color/Srgb8";

export type Fill = Srgb8 | DummyFill;

export type DummyFill = never;
