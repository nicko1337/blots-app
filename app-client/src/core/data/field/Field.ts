import type FieldConverter from "./FieldConverter";

export default class Field<Rep, Canon> {
  private _isInvalidated: boolean = true;

  constructor(
    private _converter: FieldConverter<Rep, Canon>,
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
    this._canon = this._converter.convertRepCheap(x);
    this.updateIsInvalidated();
  }

  withRep(x: Rep): Field<Rep, Canon> {
    return Field.fromRep(this._converter, x);
  }

  finalize(): Canon {
    if(this.isInvalidated) {
      this._canon = this._converter.convertRepExpensive(this._rep);
    }

    this.assertHasCanon();
    return this.canon;
  }

  private updateIsInvalidated(): void {
    this._isInvalidated = (this.canon === null);
  }

  private assertHasCanon(): asserts this is { canon: Canon } {
    if(this.canon === null) {
      throw new Error("Canon form of field not found");
    }
  }

  static fromRep<Rep, Canon>(
    conv: FieldConverter<Rep, Canon>,
    rep: Rep
  ): Field<Rep, Canon> {
    let canon = conv.convertRepExpensive(rep);
    return new Field(conv, rep, canon);
  }

  static fromCanon<Rep, Canon>(
    conv: FieldConverter<Rep, Canon>,
    canon: Canon
  ): Field<Rep, Canon> {
    let rep = conv.convertCanon(canon);
    return new Field(conv, rep, canon);
  }
};
