export default class Length<Unit> {
  constructor(
    readonly unit: Unit,
    readonly value: number,
  ) {
    // Empty
  }

  withUnit(unit: Unit): Length<Unit> {
    return new Length(
      unit,
      this.value,
    );
  }

  withValue(value: number): Length<Unit> {
    return new Length(
      this.unit,
      value,
    );
  }

  clone(): Length<Unit> {
    return new Length(
      this.unit,
      this.value,
    );
  }
};
