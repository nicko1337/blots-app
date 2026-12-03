import Srgb8 from "../data/immutable/viz/color/Srgb8";

export function convertRawRgbToSrgb8(r: number, g: number, b: number): Srgb8 {
  return new Srgb8(
    (scaleChannel8(r) << 16) |
    (scaleChannel8(g) <<  8) |
    (scaleChannel8(b) <<  0)
  );
};

function scaleChannel8(x: number): number {
  return Math.min(Math.max(x * 255, 0), 255);
}
