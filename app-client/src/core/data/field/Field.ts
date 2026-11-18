export default class Field<Rep, Canon> {
  constructor(
    public readonly rep: Rep,
    public readonly canon: Canon|null,
  ) {
    // Empty
  }

  get isInvalidated(): boolean {
    return this.canon === null;
  }

  withRep(x: Rep): Field<Rep, Canon> {
    return Field.fromRep(x);
  }

  clone(): Field<Rep, Canon> {
    return new Field(
      this.rep,
      this.canon,
    );
  }

  static fromRep<Rep, Canon>(rep: Rep): Field<Rep, Canon> {
    return new Field<Rep, Canon>(rep, null);
  }
};
