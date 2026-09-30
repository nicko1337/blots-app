// TODO replace this with something more comprehensive

export default class Color {
  constructor(
    public readonly htmlCode: string, // e.g. #ff007f
  ) {
    // Empty
  }

  withHtmlCode(htmlCode: string): Color {
    return new Color(
      htmlCode,
    );
  }

  clone(): Color {
    return new Color(
      this.htmlCode,
    )
  }
};
