import { convertRawHslToRawRgb } from "./hsl";

// From CSS Color Module Level 4 spec, section 7.1
/**
 * @param hue -  Hue as degrees 0..360
 * @param white -  Whiteness in reference range [0, 100]
 * @param black -  Blackness in reference range [0, 100]
 * @return Array of RGB components 0..1
 */
export function convertRawHwbToRawRgb(hue: number, white: number, black: number): [ number, number, number ] {
  white /= 100;
  black /= 100;

  if(white + black >= 1) {
    let gray = white / (white + black);
    return [gray, gray, gray];
  }

  let rgb = convertRawHslToRawRgb(hue, 100, 50);

  for(let i = 0; i < 3; i++) {
    rgb[i] *= (1 - white - black);
    rgb[i] += white;
  }

  return rgb;
};
