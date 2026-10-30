export default abstract class Parser<Rep, Canon> {
  abstract serialize(x: Rep): Canon;

  abstract deserialize(x: Canon): Rep;
};
