export function debounce<Args extends unknown[]>(
  fn: (...args: Args) => void,
  wait = 0,
): ((...args: Args) => void) & { cancel: () => void } {
  let timeout: ReturnType<typeof setTimeout> | undefined;

  const debounced = (...args: Args) => {
    if (timeout !== undefined) {
      clearTimeout(timeout);
    }

    timeout = setTimeout(() => {
      timeout = undefined;
      fn(...args);
    }, wait);
  };

  debounced.cancel = () => {
    if (timeout !== undefined) {
      clearTimeout(timeout);
      timeout = undefined;
    }
  };

  return debounced;
}

export function first<T>(list?: T[] | null): T | undefined {
  return list?.[0];
}

export function isFunction(value: unknown): boolean {
  return typeof value === "function";
}

export function isObject(value: unknown): value is object {
  return (
    value !== null && (typeof value === "object" || typeof value === "function")
  );
}

export function isString(value: unknown): value is string {
  return typeof value === "string";
}

let uniqueIdCounter = 0;

export function uniqueId(prefix = ""): string {
  uniqueIdCounter += 1;
  return `${prefix}${uniqueIdCounter}`;
}

export function isNil<T>(
  value: T | undefined | null,
): value is undefined | null {
  return value === null || value === undefined;
}

export function isDefined<T>(value: T | undefined | null): value is T {
  return !isNil(value);
}

export function defaultTo<T>(value: T | undefined | null, fallback: T): T {
  return isDefined(value) ? value : fallback;
}

export function isEmpty<T extends { length: number }>(obj: T) {
  return obj.length < 1;
}

export function isNilOrEmpty<T extends { length: number }>(obj?: T) {
  return isNil(obj) || obj.length < 1;
}

export function is(pred?: boolean): boolean {
  return isDefined(pred) && pred;
}

export function toArray<T>(obj: T | T[] | undefined | null): T[] {
  return isDefined(obj) ? (Array.isArray(obj) ? obj : [obj]) : [];
}

export function safeArray<T>(arr: T[] | undefined | null): T[] {
  return isDefined(arr) ? arr : [];
}

export function safeCallback<T>(f?: (e: T) => void, e?: T) {
  if (isDefined(f)) {
    if (isDefined(e)) {
      f(e);
    } else {
      (f as () => void)();
    }
  }
}
