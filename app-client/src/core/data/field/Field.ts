export default class Field<Rep, Canon> {
  private _isInvalidated: boolean = true;

  constructor(
    private _rep: Rep,
    private _canon: Canon|null,
  ) {
    this.updateIsInvalidated();
  }

  get isInvalidated(): boolean {
    return this._isInvalidated;
  }

  get rep(): Rep {
    return this._rep;
  }

  get canon(): Canon|null {
    return this._canon;
  }

  setRep(x: Rep): void {
    this._rep = x;
    this._canon = null;
    this.updateIsInvalidated();
  }

  withRep(x: Rep): Field<Rep, Canon> {
    return Field.fromRep(x);
  }

  private updateIsInvalidated(): void {
    this._isInvalidated = (this.canon === null);
  }

  static fromRep<Rep, Canon>(rep: Rep): Field<Rep, Canon> {
    return new Field<Rep, Canon>(rep, null);
  }
};
