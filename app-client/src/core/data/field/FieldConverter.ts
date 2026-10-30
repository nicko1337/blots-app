import Field from "../immutable/Field";

export default abstract class FieldConverter<Rep, Canon> {
  abstract convertRep(x: Rep): Canon;

  abstract convertCanon(x: Canon): Rep;

  fromCanon(x: Canon): Field<Rep, Canon> {
    return new Field(this.convertCanon(x), x);
  }

  /*
    Note that this does not modify the Field, and the returned canon form could differ from
    the return value of a different conversion call.
  */
  toCanon(x: Field<Rep, Canon>): Canon {
    return x.isInvalidated ? this.convertRep(x.rep) : x.canon!;
  }

  finalizeField(x: Field<Rep, Canon>): Field<Rep, Canon> {
    return x.isInvalidated ? new Field(x.rep, this.convertRep(x.rep)) : x;
  }
};
