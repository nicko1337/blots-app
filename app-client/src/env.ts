export default Object.freeze({
  dev: !import.meta.env.DEV ? undefined : {
    // Empty
  },
  prod: !import.meta.env.PROD ? undefined : {
    appviewDid: getVar(assertDid, "APPVIEW_DID"),
  },
  appviewOrigin: getVar(assertString, "APPVIEW_ORIGIN"),
  clientOrigin: getVar(assertString, "CLIENT_ORIGIN"),
});

function getVar<T>(assert: (value: unknown) => asserts value is T, name: string): T {
  const value = import.meta.env[`VITE_${name}`];
  assert(value);
  return value;
}

function mergeAsserts<T>(
  ...funcs: ((value: unknown) => asserts value is T)[]
): (value: unknown) => asserts value is T {
  return (value) => {
    let isValid = false;

    for(const f of funcs) {
      try {
        f(value);
        isValid = true;
        break;
      } catch(err) {
        // Empty
      }
    }

    return isValid;
  };
}

function assertUndefined(value: unknown): asserts value is undefined {
  if(typeof value !== "undefined") {
    throw new TypeError(`Expected undefined! Got: ${value}`);
  }
}

function assertString(value: unknown): asserts value is string {
  if(typeof value !== "string") {
    throw new TypeError(`Expected string! Got: ${value}`);
  }
}

function assertDid(value: unknown): asserts value is `did:${string}:${string}` {
  assertString(value);

  if(!value.startsWith("did:") || value.lastIndexOf(":") === 3) {
    throw new TypeError(`Expected DID! Got: ${value}`);
  }
}
