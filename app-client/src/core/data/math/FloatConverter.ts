import type FieldConverter from "../field/FieldConverter";
import type { Main as Float } from "~/lexicons/internal/app/math/float";

export class FloatConverter implements FieldConverter<number, Float> {
  convertRepCheap(x: number): null {
    return null;
  }

  convertRepExpensive(x: number): Float {
    let view = new DataView(new ArrayBuffer(4));
    view.setFloat32(0, x);

    let n = view.getInt32(0);
    let e = ((n >>> 23) & 0xff) - 127;

    if(e === -127) {
      // Zero or subnormal
      return {
        c: 0,
        e: 0,
      };
    }

    if(e >= 128) {
      throw new Error("Special types are not supported!");
    }

    let c = (n & 0x007f_ffff) | 0x0080_0000; // Positive, for now
    let numTrailingZeroes = 31 - Math.clz32(c ^ (c - 1));

    // Shift
    c >>= numTrailingZeroes;
    e += numTrailingZeroes - 23; // ntz-23 is the number of frac. bits before shifting by e

    // Set sign
    c *= (n >> 31) | 1;

    return {
      c,
      e,
    };
  }

  convertCanon(x: Float): number {
    let { c, e } = x;
    let n = 0;

    if(c === 0) {
      return 0;
    }

    // Sign
    n |= c & 0x8000_0000;
    c *= Math.sign(c);

    // Adjust for trailing zeroes
    if(c >= 2**31) {
      throw new Error("Coefficient is too large!");
    }

    let numTrailingZeroes = 31 - Math.clz32(c ^ (c - 1));
    c >>= numTrailingZeroes;
    e += numTrailingZeroes;

    // Coefficient part
    if(c >= 2**24) {
      throw new Error("Coefficient is too large!");
    }

    let cBitlen = 32 - Math.clz32(c); // Includes msb
    let shift = 24 - cBitlen;
    n |= (c << shift) & 0x007f_ffff; // Remove msb

    // Exponent
    e += cBitlen - 1;
    let biasedE = e + 127;

    if(biasedE <= 0 || biasedE >= 255) {
      throw new Error("Exponent is too large!");
    }

    n |= biasedE << 23;

    let view = new DataView(new ArrayBuffer(4));
    view.setInt32(0, n);
    return view.getFloat32(0);
  }
};
