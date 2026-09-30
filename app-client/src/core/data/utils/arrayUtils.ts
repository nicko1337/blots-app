export function withPushed<T>(arr: T[], x: T): T[] {
  return [ ...arr, x ];
};

export function withUnshifted<T>(arr: T[], x: T): T[] {
  return [ x, ...arr ];
};

export function withReplaced<T>(arr: T[], oldX: T, newX: T): T[] {
  let idx = arr.indexOf(oldX);

  if(idx === -1) {
    return arr;
  }

  arr = arr.slice();
  arr.splice(idx, 1, newX);
  return arr;
};

export function withSwapped<T>(arr: T[], a: T, b: T): T[] {
  let idxA = arr.indexOf(a);
  let idxB = arr.indexOf(b);

  if(idxA === -1 || idxB === -1) {
    return arr;
  }

  arr = arr.slice();
  arr[idxA] = b;
  arr[idxB] = a;
  return arr;
};

export function withRemoved<T>(arr: T[], x: T): T[] {
  let idx = arr.indexOf(x);

  if(idx === -1) {
    return arr;
  }

  arr = arr.slice();
  arr.splice(idx, 1);
  return arr;
};
