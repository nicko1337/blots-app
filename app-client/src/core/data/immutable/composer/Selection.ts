import type Point from "../math/point";
import type Palette from "./palette/palette";
import type PrimaryBlotSelection from "./primaryBlotSelection";

export default class Selection {
  constructor(
    readonly palette: Palette,
    readonly touchStartPoint: Point|null = null,
    readonly touchEndPoint: Point|null = null,
    readonly primaryBlot: PrimaryBlotSelection|null = null,
    readonly nextSwatchId: number = 0,
    readonly nextSwatchSolidColorId: number = 0,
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
