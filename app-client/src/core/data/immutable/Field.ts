export default class Field<Rep, Canon> {
  constructor(
    private _rep: Rep,
    private _canon: Canon|null,
  ) {
    // Empty
  }

  get rep(): Rep {
    return this._rep;
  }

  get canon(): Canon|null {
    return this._canon;
  }

  get isInvalidated(): boolean {
    return this._canon === null;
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
