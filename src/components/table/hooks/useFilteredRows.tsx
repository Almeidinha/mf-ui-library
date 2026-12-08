import { isEmpty, isNil, isString } from "helpers/safe-navigation";
import { useMemo } from "react";

export interface IFilter<D> {
  fn?: string | ((el: D) => boolean);
  mode?: "fuzzy" | "exact";
}

export function useFilteredRows<D>(data: D[], state: IFilter<D>): D[] {
  const filter = state.fn;
  const needsIndex = isString(filter) && !isEmpty(filter);
  const filterableData = useMemo(
    () => (needsIndex ? data.map(flatValues) : []),
    [data, needsIndex],
  );
  return useMemo(() => {
    if (isNil(filter) || (isString(filter) && isEmpty(filter))) {
      return data;
    }
    if (isString(filter)) {
      const match = state.mode === "fuzzy" ? fuzzyMatch : exactMatch;
      return data.filter((_, index) =>
        filterableData[index].some((value) => match(value, filter)),
      );
    }
    return data.filter(filter);
  }, [data, filter, filterableData, state.mode]);
}

// "exact" retains case-insensitive substring matching, treating input literally.
function exactMatch(str: string, pattern: string) {
  return str.toLowerCase().includes(pattern.toLowerCase());
}

function fuzzyMatch(str: string, pattern: string) {
  return (
    Array.from(pattern).reduce((index, character) => {
      if (index === -1) {
        return -1;
      }
      const matchIndex = str.indexOf(character, index);
      return matchIndex === -1 ? -1 : matchIndex + character.length;
    }, 0) !== -1
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function flatValues(obj: unknown): string[] {
  if (!isRecord(obj)) {
    return [String(obj)];
  }

  return Object.values(obj).flatMap((value): string[] => {
    if (isRecord(value)) {
      return flatValues(value);
    }

    return [String(value)];
  });
}
