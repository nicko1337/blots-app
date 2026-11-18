import { withDeleted, withSet, withSubsetDeleted } from "../../utils/mapUtils";
import type Transform from "../math/transform";
import type Length from "./length";

export default class Metrics<Unit> {
  private constructor(
    private readonly transforms: Map<Unit, Transform> = new Map(),
    private readonly localLengths: Map<Length<Unit>, number> = new Map(),
  ) {
    // Empty
  }

  transformGlobalLengthToLocal(length: Length<Unit>): number {
    let value = this.localLengths.get(length);

    if(value === undefined) {
      value = this.transforms.get(length.unit)!.transformGlobalLengthToLocal(length.value);
      this.localLengths.set(length, value);
    }

    return value;
  }

  isLocalLengthOfGlobalCached(length: Length<Unit>): boolean {
    return this.localLengths.has(length);
  }

  withTransformAdded(unit: Unit, transform: Transform): Metrics<Unit> {
    let old = this.transforms.get(unit);

    if(old === undefined) {
      return this.withTransforms(
        withSet(this.transforms, unit, transform)
      );
    }

    if(old === transform) {
      return this;
    }

    return new Metrics(
      withSet(this.transforms, unit, transform),
      withSubsetDeleted(this.localLengths, (key: Length<Unit>, value: number) => key.unit === unit),
    );
  }

  withTransformRemoved(unit: Unit): Metrics<Unit> {
    if(!this.transforms.has(unit)) {
      return this;
    }

    return new Metrics(
      withDeleted(this.transforms, unit),
      withSubsetDeleted(this.localLengths, (key: Length<Unit>, value: number) => key.unit === unit),
    );
  }

  withLocalLengthOfGlobalUncached(length: Length<Unit>): Metrics<Unit> {
    if(!this.localLengths.has(length)) {
      return this;
    }

    return this.withLocalLengths(
      withDeleted(this.localLengths, length)
    );
  }

  private withTransforms(transforms: Map<Unit, Transform>): Metrics<Unit> {
    return new Metrics(
      transforms,
      this.localLengths,
    );
  }

  private withLocalLengths(localLengths: Map<Length<Unit>, number>): Metrics<Unit> {
    return new Metrics(
      this.transforms,
      localLengths,
    );
  }

  clone(): Metrics<Unit> {
    return new Metrics(
      this.transforms,
      this.localLengths,
    );
  }

  static fromTransforms<Unit>(transforms: Map<Unit, Transform>): Metrics<Unit> {
    return new Metrics(
      transforms,
      new Map(),
    );
  }

  static fromEmpty<Unit>(): Metrics<Unit> {
    return Metrics.fromTransforms(new Map());
  }
};
