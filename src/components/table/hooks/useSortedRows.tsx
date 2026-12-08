import { compareValues } from "@helpers";
import { useMemo } from "react";

type SortableValue = string | number | boolean | null | undefined | Date;
export type SortGetter<D> = (row: D) => SortableValue;

export interface ISort<D> {
  direction: "ASC" | "DESC" | "NONE";
  getter: SortGetter<D>;
}

export function useSortedRows<D>(data: D[], sort: ISort<D>[]) {
  return useMemo(() => {
    // Later criteria were applied last by the stable-sort pipeline and have
    // higher priority. Preserve that contract with one comparator.
    const criteria = sort
      .filter(({ direction }) => direction !== "NONE")
      .slice()
      .reverse();
    if (criteria.length === 0) {
      return data;
    }
    return [...data].sort((a, b) => {
      for (const criterion of criteria) {
        const compared = compareValues(
          criterion.getter(a),
          criterion.getter(b),
        );
        if (compared !== 0) {
          return criterion.direction === "DESC" ? -compared : compared;
        }
      }
      return 0;
    });
  }, [data, sort]);
}
