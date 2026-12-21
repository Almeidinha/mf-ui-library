import { IconMinor } from "components/icon";
import { InputField as InputFieldBase } from "components/input-field";
import { Margin } from "foundation/spacing";
import { FC, PropsWithChildren } from "helpers/generic-types";
import { If } from "helpers/nothing";
import { isDefined, isString, toArray } from "helpers/safe-navigation";
import { useControllableState } from "hooks";
import { InputHTMLAttributes, useId, useMemo } from "react";
import { styled } from "styled-components";

import { CustomCalendar } from "./components";
import { DateObject, type DateObjectInstance } from "./datePickerVendor";
import {
  type isUnavailableParams,
  renderArrows,
} from "./helpers/date-picker-factory";
import { toDateString, toLocalDate } from "./helpers/date-utils";

export type DateRange = {
  start?: string;
  end?: string;
};

type HTMLProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "onClick" | "min" | "max"
>;

export type IDateRangePickerProps = PropsWithChildren<
  HTMLProps & {
    value?: DateRange;
    defaultValue?: DateRange;
    onChange?: (range: DateRange) => void;
    onOpenChange?: (open: boolean) => void;
    isOpen?: boolean;
    defaultOpen?: boolean;
    label?: string;
    format?: string;
    min?: string;
    max?: string;
    isAvailable?: (props: isUnavailableParams<string>) => boolean;
    numberOfMonths?: number;
  }
>;

const InputDatePicker = styled.div`
  position: relative;
`;

const Calendar = styled(CustomCalendar)`
  position: absolute;
  z-index: 1;
`;

const InputField = styled(InputFieldBase)<{ $disabled: boolean }>`
  margin-bottom: ${Margin.xxs};
  ${({ $disabled }) => ($disabled ? "opacity: 0.72;" : "")}
`;

const DEFAULT_DATE_FORMAT = "DD/MM/YYYY";

const toDateObject = (date: string): DateObjectInstance =>
  new DateObject(toLocalDate(date));

export const DateRangePicker: FC<IDateRangePickerProps> = ({
  value: valueProp,
  defaultValue,
  onChange: onChangeProp,
  onOpenChange,
  isAvailable = () => true,
  isOpen,
  defaultOpen,
  format = DEFAULT_DATE_FORMAT,
  children,
  min,
  max,
  label,
  disabled,
  numberOfMonths = 2,
  ...HTMLInputProps
}) => {
  const calendarId = useId();

  const [range, setRange] = useControllableState<DateRange, false>({
    value: valueProp,
    defaultValue: defaultValue ?? {},
    onChange: onChangeProp,
  });

  const [open, setOpen] = useControllableState<boolean, false>({
    value: isOpen,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
  });

  const vendorValue = useMemo(() => {
    const dates: DateObjectInstance[] = [];

    if (isDefined(range.start) && range.start !== "") {
      dates.push(toDateObject(range.start));
    }
    if (isDefined(range.end) && range.end !== "") {
      dates.push(toDateObject(range.end));
    }

    return dates;
  }, [range.start, range.end]);

  const formatDate = (date?: string): string => {
    if (!isDefined(date) || date === "") {
      return "";
    }

    return toDateObject(date).format(format);
  };

  const hasValue =
    (isDefined(range.start) && range.start !== "") ||
    (isDefined(range.end) && range.end !== "");

  const displayValue = hasValue
    ? [formatDate(range.start), formatDate(range.end)]
        .filter((part) => part !== "")
        .join(" - ")
    : "";

  const handleChange = (
    selectedDates: DateObjectInstance | DateObjectInstance[] | null,
  ) => {
    if (disabled) {
      return;
    }

    const dates = toArray(selectedDates).map((selected) => selected.toDate());

    setRange({
      start: isDefined(dates[0]) ? toDateString(dates[0]) : undefined,
      end: isDefined(dates[1]) ? toDateString(dates[1]) : undefined,
    });

    if (dates.length > 1) {
      setOpen(false);
    }
  };

  return (
    <InputDatePicker>
      <InputField
        role="combobox"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={calendarId}
        placeholder={isString(format) ? `${format} - ${format}` : undefined}
        {...HTMLInputProps}
        readOnly={hasValue}
        value={displayValue}
        onChange={() => undefined}
        onClick={() => {
          if (!disabled) {
            setOpen(!open);
          }
        }}
        label={label}
        disabled={disabled}
        $disabled={Boolean(disabled)}
      >
        <InputField.Icon>
          <IconMinor.Calendar />
        </InputField.Icon>
      </InputField>

      <If is={open}>
        <div
          role="dialog"
          id={calendarId}
          aria-label={label ?? "Choose date range"}
        >
          <Calendar
            range
            numberOfMonths={numberOfMonths}
            format={format}
            renderButton={renderArrows}
            readOnly={isDefined(valueProp) && !isDefined(onChangeProp)}
            mapDays={(day) => ({
              disabled: !isAvailable({
                date: toDateString(day.date.toDate()),
                isSameDate: (a, b) =>
                  day.isSameDate(toDateObject(a), toDateObject(b)),
              }),
            })}
            value={vendorValue}
            minDate={isDefined(min) ? toDateObject(min) : undefined}
            maxDate={isDefined(max) ? toDateObject(max) : undefined}
            onChange={handleChange}
          >
            {children}
          </Calendar>
        </div>
      </If>
    </InputDatePicker>
  );
};
