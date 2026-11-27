import type SwatchColor from "./SwatchColor";

export default class Swatch {
  constructor(
    readonly colors: SwatchColor[],
    readonly id: number,
  ) {
    // Empty
  }

  withColors(colors: SwatchColor[]): Swatch {
    return new Swatch(
      colors,
      this.id,
    );
  }

  withId(id: number): Swatch {
    return new Swatch(
      this.colors,
      id,
    );
  }
};
