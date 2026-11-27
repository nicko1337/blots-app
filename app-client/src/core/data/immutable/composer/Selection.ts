import type Point from "../math/Point";
import type Palette from "./palette/Palette";
import type PrimaryBlotSelection from "./PrimaryBlotSelection";

export default class Selection {
  constructor(
    readonly palette: Palette,
    readonly touchStartPoint: Point|null = null,
    readonly touchEndPoint: Point|null = null,
    readonly primaryBlot: PrimaryBlotSelection|null = null,
    readonly nextSwatchId: number = 0,
    readonly nextSwatchColorId: number = 0,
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
      this.nextSwatchColorId,
    );
  }

  withTouchStartPoint(touchStartPoint: Point|null): Selection {
    return new Selection(
      this.palette,
      touchStartPoint,
      this.touchEndPoint,
      this.primaryBlot,
      this.nextSwatchId,
      this.nextSwatchColorId,
    );
  }

  withTouchEndPoint(touchEndPoint: Point|null): Selection {
    return new Selection(
      this.palette,
      this.touchStartPoint,
      touchEndPoint,
      this.primaryBlot,
      this.nextSwatchId,
      this.nextSwatchColorId,
    );
  }

  withPrimaryBlot(primaryBlot: PrimaryBlotSelection|null): Selection {
    return new Selection(
      this.palette,
      this.touchStartPoint,
      this.touchEndPoint,
      primaryBlot,
      this.nextSwatchId,
      this.nextSwatchColorId,
    );
  }

  withNextSwatchId(nextSwatchId: number): Selection {
    return new Selection(
      this.palette,
      this.touchStartPoint,
      this.touchEndPoint,
      this.primaryBlot,
      nextSwatchId,
      this.nextSwatchColorId,
    );
  }

  withNextSwatchColorId(nextSwatchColorId: number): Selection {
    return new Selection(
      this.palette,
      this.touchStartPoint,
      this.touchEndPoint,
      this.primaryBlot,
      this.nextSwatchId,
      nextSwatchColorId,
    );
  }

  clone(): Selection {
    return new Selection(
      this.palette,
      this.touchStartPoint,
      this.touchEndPoint,
      this.primaryBlot,
      this.nextSwatchId,
      this.nextSwatchColorId,
    );
  }
};
