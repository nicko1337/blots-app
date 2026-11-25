import type { SwatchColor } from "./swatch";
import type Swatch from "./swatch";

export default class Palette {
  constructor(
    public readonly swatches: Swatch[] = [ ],
    public readonly selSwatch: Swatch|null = null,
    public readonly selColor: SwatchColor|null = null,
  ) {
    // Empty
  }

  withSwatches(swatches: Swatch[]): Palette {
    return new Palette(
      swatches,
      this.selSwatch,
      this.selColor,
    );
  }

  withSelSwatch(selSwatch: Swatch|null): Palette {
    return new Palette(
      this.swatches,
      selSwatch,
      this.selColor,
    );
  }

  withSelColor(selColor: SwatchColor|null): Palette {
    return new Palette(
      this.swatches,
      this.selSwatch,
      selColor,
    );
  }

  clone(): Palette {
    return new Palette(
      this.swatches,
      this.selSwatch,
      this.selColor,
    );
  }
};
