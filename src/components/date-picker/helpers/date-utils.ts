import { isDefined } from "helpers/safe-navigation";

/** Parses a `YYYY-MM-DD` string as a local date (no timezone shifting). */
export function toLocalDate(dateString: string): Date {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** Formats a local date as `YYYY-MM-DD`. */
export function toDateString(date: Date | undefined): string {
  if (!isDefined(date)) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}
