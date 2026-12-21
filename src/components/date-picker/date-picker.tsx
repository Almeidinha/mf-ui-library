import { FC } from "helpers/generic-types";

import {
  datePickerFactory,
  IDatePickerProps as IBaseProps,
  IDatePickerSlots,
} from "./helpers/date-picker-factory";
import { toDateString, toLocalDate } from "./helpers/date-utils";

export type IDatePickerProps = IBaseProps<string>;

export const DatePicker: FC<IDatePickerProps, IDatePickerSlots> =
  datePickerFactory({
    toDate: (str) => toLocalDate(str),
    fromDate: (date) => toDateString(date),
    empty: (str) => str === "",
  });
