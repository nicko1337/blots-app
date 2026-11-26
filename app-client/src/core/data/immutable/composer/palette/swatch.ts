import type { Fill } from "../../viz/fill";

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

export class SwatchColor {
  constructor(
    readonly fill: Fill,
    readonly cssColor: string,
    readonly id: number,
  ) {
    // Empty
  }

  withFill(fill: Fill): SwatchColor {
    return new SwatchColor(
      fill,
      this.cssColor,
      this.id,
    );
  }

  withCssColor(cssColor: string): SwatchColor {
    return new SwatchColor(
      this.fill,
      cssColor,
      this.id,
    );
  }

  withId(id: number): SwatchColor {
    return new SwatchColor(
      this.fill,
      this.cssColor,
      id,
    );
  }

  clone(): SwatchColor {
    return new SwatchColor(
      this.fill,
      this.cssColor,
      this.id,
    );
  }
};
