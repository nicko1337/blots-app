import type Swatch from "./Swatch";
import type SwatchColor from "./SwatchColor";

export default class Palette {
  constructor(
    readonly swatches: Swatch[] = [ ],
    readonly selSwatch: Swatch|null = null,
    readonly selColor: SwatchColor|null = null,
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
