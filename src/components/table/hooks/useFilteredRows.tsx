import { isEmpty, isNil, isString } from "helpers/safe-navigation";
import { useMemo } from "react";

export interface IFilter<D> {
  fn?: string | ((el: D) => boolean);
  mode?: "fuzzy" | "exact";
}

export function useFilteredRows<D>(data: D[], state: IFilter<D>): D[] {
  // first memorize the data in fuzzy filterable form
  // ie turn each object into a flat array of strings
  const filterableData = useMemo(() => {
    return data.map((el) => {
      return flatValues(el);
    });
  }, [data]);

  const filter = state.fn;

  if (isNil(filter)) {
    return data;
  }

  if (isString(filter)) {
    if (isEmpty(filter)) {
      return data;
    }

    const match = state.mode === "fuzzy" ? fuzzyMatch : exactMatch;

    return data.filter((_, index) =>
      filterableData[index].some((el) => match(el, filter)),
    );
  }

  return data.filter(filter);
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
