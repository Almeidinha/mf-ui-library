import { IconMinor } from "components/icon";
import { InputField as InputFieldBase } from "components/input-field";
import { Button } from "components/molecules/button";
import { AnchoredLayer } from "components/overlay/anchored-layer";
import { Borders, Surface } from "foundation/colors";
import { Motion } from "foundation/motion";
import { Radii } from "foundation/radii";
import { Margin, Padding } from "foundation/spacing";
import { FC, PropsWithChildren } from "helpers/generic-types";
import { If } from "helpers/nothing";
import { isDefined, isString, toArray } from "helpers/safe-navigation";
import { useControllableState, useMergedRefs, useOnClickOutside } from "hooks";
import {
  InputHTMLAttributes,
  type MouseEvent,
  useCallback,
  useId,
  useMemo,
  useRef,
} from "react";
import { styled } from "styled-components";

import { calendarIn, CustomCalendar } from "./components";
import { DateObject, type DateObjectInstance } from "./datePickerVendor";
import {
  CalendarIconButton,
  type isUnavailableParams,
  renderArrows,
} from "./helpers/date-picker-factory";
import { toDateString, toLocalDate } from "./helpers/date-utils";

export type DateRange = {
  start?: string;
  end?: string;
};

export type DateRangePreset = {
  label: string;
  start: string;
  end: string;
};

/** Common BI presets relative to today, in the picker's YYYY-MM-DD format. */
export function getRelativeDateRangePresets(
  reference: Date = new Date(),
): DateRangePreset[] {
  const today = new Date(
    reference.getFullYear(),
    reference.getMonth(),
    reference.getDate(),
  );
  const toIso = (date: Date) => toDateString(date);
  const shift = (days: number) => {
    const date = new Date(today);
    date.setDate(date.getDate() + days);
    return date;
  };

  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);
  const quarterStart = new Date(
    today.getFullYear(),
    Math.floor(today.getMonth() / 3) * 3,
    1,
  );
  const yearStart = new Date(today.getFullYear(), 0, 1);

  return [
    { label: "Today", start: toIso(today), end: toIso(today) },
    { label: "Yesterday", start: toIso(shift(-1)), end: toIso(shift(-1)) },
    { label: "Last 7 days", start: toIso(shift(-6)), end: toIso(today) },
    { label: "Last 30 days", start: toIso(shift(-29)), end: toIso(today) },
    {
      label: "This month",
      start: toIso(monthStart),
      end: toIso(today),
    },
    {
      label: "Last month",
      start: toIso(lastMonthStart),
      end: toIso(lastMonthEnd),
    },
    {
      label: "Quarter to date",
      start: toIso(quarterStart),
      end: toIso(today),
    },
    { label: "Year to date", start: toIso(yearStart), end: toIso(today) },
  ];
}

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
    /** Close when the user clicks outside the input/calendar. Defaults to true. */
    closeOnOutsideClick?: boolean;
    /**
     * Render the calendar inline (absolute under the input, default) or in
     * a portal anchored to the input when `false`. Portal mode escapes
     * overflow clipping from ancestors.
     */
    disablePortal?: boolean;
    label?: string;
    format?: string;
    min?: string;
    max?: string;
    isAvailable?: (props: isUnavailableParams<string>) => boolean;
    numberOfMonths?: number;
    /** Quick ranges rendered next to the calendar. */
    presets?: DateRangePreset[];
  }
>;

const InputDatePicker = styled.div`
  position: relative;
`;

const CalendarDialogFrame = styled.div<{ $inline?: boolean }>`
  position: ${({ $inline }) => ($inline ? "absolute" : "static")};
  top: 100%;
  inset-inline-start: 0;
  z-index: 1;
  display: flex;
  animation: ${calendarIn as unknown as string} ${Motion.duration.fast} ${Motion.easing.emphasized};

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Calendar = styled(CustomCalendar)``;

const PresetsFrame = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 140px;
  box-sizing: border-box;
  padding: ${Padding.xs};
  background: ${Surface.Default.Default};
  border: 1px solid ${Borders.Default.Muted};
  border-inline-end: 0;
  border-start-start-radius: ${Radii.md};
  border-end-start-radius: ${Radii.md};
`;

const PresetButton = styled(Button).attrs({
  type: "button",
  plain: true,
  subtle: true,
})`
  justify-content: flex-start;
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
  closeOnOutsideClick = true,
  disablePortal,
  format = DEFAULT_DATE_FORMAT,
  children,
  min,
  max,
  label,
  disabled,
  numberOfMonths = 2,
  presets = [],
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

  const anchorRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const toggleOpen = () => {
    if (!disabled) {
      setOpen(!open);
    }
  };

  const clickOutsideRef = useOnClickOutside(
    useCallback(
      (event: Event) => {
        if (!open || !closeOnOutsideClick) {
          return;
        }

        const target = event.target as Node | null;

        // In portal mode the panel lives outside the wrapper in the DOM.
        if (panelRef.current?.contains(target)) {
          return;
        }

        setOpen(false);
      },
      [open, closeOnOutsideClick, setOpen],
    ),
  );

  const wrapperRef = useMergedRefs(anchorRef, clickOutsideRef);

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
    <InputDatePicker ref={wrapperRef}>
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
        onClick={toggleOpen}
        label={label}
        disabled={disabled}
        $disabled={Boolean(disabled)}
      >
        <InputField.Icon>
          <CalendarIconButton
            tabIndex={-1}
            disabled={disabled}
            aria-label="Choose date range"
            onMouseDown={(event: MouseEvent<HTMLButtonElement>) =>
              event.preventDefault()
            }
            onClick={toggleOpen}
          >
            <IconMinor.Calendar />
          </CalendarIconButton>
        </InputField.Icon>
      </InputField>

      <If is={open}>
        <AnchoredLayer
          open
          disablePortal={disablePortal}
          anchorRef={anchorRef}
          placement="bottom-start"
          offset={4}
          matchAnchorWidth={false}
        >
          <CalendarDialogFrame
            ref={panelRef}
            $inline={disablePortal !== false}
            role="dialog"
            id={calendarId}
            aria-label={label ?? "Choose date range"}
          >
            {presets.length > 0 ? (
              <PresetsFrame>
                {presets.map((preset) => (
                  <PresetButton
                    key={preset.label}
                    onClick={() => {
                      setRange({ start: preset.start, end: preset.end });
                      setOpen(false);
                    }}
                  >
                    {preset.label}
                  </PresetButton>
                ))}
              </PresetsFrame>
            ) : null}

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
          </CalendarDialogFrame>
        </AnchoredLayer>
      </If>
    </InputDatePicker>
  );
};
