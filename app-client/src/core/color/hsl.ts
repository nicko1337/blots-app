// From CSS Color Module Level 4 spec, section 7.1
/**
 * @param hue - Hue as degrees 0..360
 * @param sat - Saturation in reference range [0, 100]
 * @param light - Lightness in reference range [0, 100]
 * @return Array of sRGB components; in-gamut colors in range [0..1]
 */
export function convertRawHslToRawRgb(hue: number, sat: number, light: number): [ number, number, number ] {
  sat /= 100;
  light /= 100;

  function f(n: number): number {
    let k = (n + hue / 30) % 12;
    let a = sat * Math.min(light, 1 - light);
    return light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  }

  return [f(0), f(8), f(4)];
};
