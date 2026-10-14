export default class Color {
  constructor(
    public readonly cssCode: string, // e.g. #ff007f
  ) {
    // Empty
  }

  withCssCode(cssCode: string): Color {
    return new Color(
      cssCode,
    );
  }

  clone(): Color {
    return new Color(
      this.cssCode,
    )
  }
};
