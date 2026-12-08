import * as DatePickerModule from "react-multi-date-picker";

// The vendor's CJS bundle exposes DateObject through module.exports, while its
// ESM bundle exposes a named export. Support native Node ESM and bundlers alike.
type DateObjectConstructor = typeof DatePickerModule.DateObject;
export const DateObject: DateObjectConstructor =
  DatePickerModule.DateObject ??
  (DatePickerModule.default as unknown as { DateObject: DateObjectConstructor })
    .DateObject;
export type DateObjectInstance = InstanceType<DateObjectConstructor>;
