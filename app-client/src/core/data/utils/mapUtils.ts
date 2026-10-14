export function withSet<K, V>(map: Map<K, V>, key: K, value: V): Map<K, V> {
  return map.get(key) !== value ? new Map(map).set(key, value) : map;
};

export function withReplaced<K, V>(map: Map<K, V>, key: K, value: V): Map<K, V> {
  return map.has(key) ? new Map(map).set(key, value) : map;
};

export function withDeleted<K, V>(map: Map<K, V>, key: K): Map<K, V> {
  if(!map.has(key)) {
    return map;
  }

  map = new Map(map);
  map.delete(key);
  return map;
};

export function withSubsetDeleted<K, V>(map: Map<K, V>, isInSubset: (key: K, value: V) => boolean): Map<K, V> {
  let map2 = new Map();

  for(let [ key, value ] of map.entries()) {
    if(!isInSubset(key, value)) {
      map2.set(key, value);
    }
  }

  return map2;
};
