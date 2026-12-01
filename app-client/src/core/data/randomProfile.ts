import Art from "./immutable/viz/Art";
import Srgb8 from "./immutable/viz/color/Srgb8";

export async function getDefaultProfileHead(did: string): Promise<Art> {
  const DEGREE_PRECISION = 256; // Per degree
  const HashArray = Uint32Array; // Must be unsigned

  const message = `profile ${0 /* Message num. */} ${did.length} ${did}`;
  const messageBytes = new TextEncoder().encode(message);
  const hash = await crypto.subtle.digest("SHA-256", messageBytes);
  const hashArr = new HashArray(hash);
  let hashNum = 0n;

  for(let i = 0; i < hashArr.length; i++) {
    hashNum = hashNum * BigInt(2**HashArray.BYTES_PER_ELEMENT) + BigInt(hashArr[i]);
  }

  let hueInt: bigint;
  [ hashNum, hueInt ] = divMod(hashNum, BigInt(360 * DEGREE_PRECISION));

  const hue = Number(hueInt) / DEGREE_PRECISION;
  const saturation = 100;
  const lightness = 50;

  return Art.from(convertRawRgbToSrgb8(...convertRawHslToRawRgb(hue, saturation, lightness)));
};

function divMod(n: bigint, by: bigint): [ bigint, bigint ] {
  return [
    n / by,
    n % by,
  ];
}

// From CSS Color Module Level 4 spec, section 7.1
/**
 * @param hue - Hue as degrees 0..360
 * @param sat - Saturation in reference range [0, 100]
 * @param light - Lightness in reference range [0, 100]
 * @return Array of sRGB components; in-gamut colors in range [0..1]
 */
function convertRawHslToRawRgb(hue: number, sat: number, light: number): [ number, number, number ] {
  sat /= 100;
  light /= 100;

  function f(n: number): number {
    let k = (n + hue / 30) % 12;
    let a = sat * Math.min(light, 1 - light);
    return light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  }

  return [f(0), f(8), f(4)];
}

function convertRawRgbToSrgb8(r: number, g: number, b: number): Srgb8 {
  return new Srgb8(
    (scaleChannel8(r) << 16) |
    (scaleChannel8(g) <<  8) |
    (scaleChannel8(b) <<  0)
  );
}

function scaleChannel8(x: number): number {
  return Math.min(Math.max(x * 255, 0), 255);
}
