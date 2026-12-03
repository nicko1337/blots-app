import { convertRawHslToRawRgb } from "../color/hsl";
import { convertRawRgbToSrgb8 } from "../color/rgb";
import Art from "./immutable/viz/Art";

export async function getDefaultProfileHead(did: string): Promise<Art> {
  const message = `profile ${0 /* Message num. */} ${did.length} ${did}`;
  const messageBytes = new TextEncoder().encode(message);
  const hash = await crypto.subtle.digest("SHA-256", messageBytes);
  const random = new DataView(hash);
  let i = 0;

  let hue = random.getUint16(i, true) / 2**16 * 360;
  i += 2;

  hue = Math.max(Math.min(hue, 360), 0);

  const saturation = 100;
  const lightness = 50;

  return Art.from(convertRawRgbToSrgb8(...convertRawHslToRawRgb(hue, saturation, lightness)));
};
