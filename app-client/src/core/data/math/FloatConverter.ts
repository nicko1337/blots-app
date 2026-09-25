import type FieldConverter from "../field/FieldConverter";
import type { Float } from "~/lexicons/internal/app/math/defs";

export class FloatConverter implements FieldConverter<number, Float> {
  convertRepCheap(x: number): null {
    return null;
  }

  convertRepExpensive(x: number): Float {
    let view = new DataView(new ArrayBuffer(4));
    view.setFloat32(0, x);

    let n = view.getInt32(0);
    let p = ((n >>> 23) & 0xff) - 127;

    if(p === -127) {
      // Zero or subnormal
      return {
        z: 0,
        p: 0,
      };
    }

    let z = (n & 0x007f_ffff) | 0x0080_0000; // Positive, for now
    let numTrailingZeroes = 31 - Math.clz32(z ^ (z - 1));

    // Shift
    z >>= numTrailingZeroes;
    p += numTrailingZeroes - 23; // ntz-23 is the number of frac. bits before shifting by p

    // Set sign
    z *= (n >> 31) | 1;

    return {
      z,
      p,
    };
  }

  convertCanon(x: Float): number {
    let { z, p } = x;
    let n = 0;

    if(z === 0) {
      return 0;
    }

    // Sign
    n |= z & 0x8000_0000;
    z *= Math.sign(z);

    // Adjust for trailing zeroes
    if(z >= 2**32) {
      throw new Error("Integer part is too large!");
    }

    let numTrailingZeroes = 31 - Math.clz32(z ^ (z - 1));
    z >>= numTrailingZeroes;
    p += numTrailingZeroes;

    // Integer part
    if(z >= 2**24) {
      throw new Error("Integer part is too large!");
    }

    let zBitlen = 32 - Math.clz32(z); // Includes msb
    let shift = 24 - zBitlen;
    n |= (z << shift) & 0x007f_ffff; // Remove msb

    // Power
    p += zBitlen - 1;
    let biasedP = p + 127;

    if(biasedP <= 0 || biasedP >= 255) {
      throw new Error("Power is too large!");
    }

    n |= biasedP << 23;

    let view = new DataView(new ArrayBuffer(4));
    view.setInt32(0, n);
    return view.getFloat32(0);
  }
};
