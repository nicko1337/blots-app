export default class Srgb8 {
  constructor(
    public readonly rgb: number, // e.g. 0xff007f for #ff007f
  ) {
    // Empty
  }

  withRgb(rgb: number): Srgb8 {
    return new Srgb8(
      rgb,
    );
  }

  clone(): Srgb8 {
    return new Srgb8(
      this.rgb,
    )
  }
};
