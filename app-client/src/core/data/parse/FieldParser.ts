import Field from "../immutable/Field";
import Parser from "./Parser";

export default abstract class FieldParser<Rep, Canon> extends Parser<Field<Rep, Canon>, Canon> {
  abstract convertRep(x: Rep): Canon;

  abstract convertCanon(x: Canon): Rep;

  /*
    Note that this does not modify the Field, and the returned canon form could differ from
    the return value of a different conversion call.
  */
  serialize(x: Field<Rep, Canon>): Canon {
    return x.isInvalidated ? this.convertRep(x.rep) : x.canon!;
  }

  deserialize(x: Canon): Field<Rep, Canon> {
    return new Field(this.convertCanon(x), x);
  }
};
