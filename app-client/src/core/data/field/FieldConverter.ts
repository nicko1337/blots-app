export default interface FieldConverter<Rep, Canon> {
  convertRepCheap(x: Rep): Canon|null;

  convertRepExpensive(x: Rep): Canon;

  convertCanon(x: Canon): Rep;
};
