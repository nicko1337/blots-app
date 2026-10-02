import Field from "../immutable/Field";

export default abstract class FieldConverter<Rep, Canon> {
  abstract convertRep(x: Rep): Canon;

  abstract convertCanon(x: Canon): Rep;

  finalizeField(x: Field<Rep, Canon>): Field<Rep, Canon> {
    return x.isInvalidated ? new Field(x.rep, this.convertRep(x.rep)) : x;
  }
};
