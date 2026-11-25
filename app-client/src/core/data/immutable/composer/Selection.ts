import type Point from "../math/point";
import type Palette from "./palette/palette";
import type PrimaryBlotSelection from "./primaryBlotSelection";

export default class Selection {
  constructor(
    public readonly palette: Palette,
    public readonly touchStartPoint: Point|null = null,
    public readonly touchEndPoint: Point|null = null,
    public readonly primaryBlot: PrimaryBlotSelection|null = null,
    public readonly nextSwatchId: number = 0,
    public readonly nextSwatchSolidColorId: number = 0,
  ) {
    // Empty
  }

  withPalette(palette: Palette): Selection {
    return new Selection(
      palette,
      this.touchStartPoint,
      this.touchEndPoint,
      this.primaryBlot,
      this.nextSwatchId,
      this.nextSwatchSolidColorId,
    );
  }

  withTouchStartPoint(touchStartPoint: Point|null): Selection {
    return new Selection(
      this.palette,
      touchStartPoint,
      this.touchEndPoint,
      this.primaryBlot,
      this.nextSwatchId,
      this.nextSwatchSolidColorId,
    );
  }

  withTouchEndPoint(touchEndPoint: Point|null): Selection {
    return new Selection(
      this.palette,
      this.touchStartPoint,
      touchEndPoint,
      this.primaryBlot,
      this.nextSwatchId,
      this.nextSwatchSolidColorId,
    );
  }

  withPrimaryBlot(primaryBlot: PrimaryBlotSelection|null): Selection {
    return new Selection(
      this.palette,
      this.touchStartPoint,
      this.touchEndPoint,
      primaryBlot,
      this.nextSwatchId,
      this.nextSwatchSolidColorId,
    );
  }

  withNextSwatchId(nextSwatchId: number): Selection {
    return new Selection(
      this.palette,
      this.touchStartPoint,
      this.touchEndPoint,
      this.primaryBlot,
      nextSwatchId,
      this.nextSwatchSolidColorId,
    );
  }

  withNextSwatchSolidColorId(nextSwatchSolidColorId: number): Selection {
    return new Selection(
      this.palette,
      this.touchStartPoint,
      this.touchEndPoint,
      this.primaryBlot,
      this.nextSwatchId,
      nextSwatchSolidColorId,
    );
  }

  clone(): Selection {
    return new Selection(
      this.palette,
      this.touchStartPoint,
      this.touchEndPoint,
      this.primaryBlot,
      this.nextSwatchId,
      this.nextSwatchSolidColorId,
    );
  }
};
