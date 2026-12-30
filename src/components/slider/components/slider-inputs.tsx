import { InputField } from "components/input-field";
import { Padding } from "foundation/spacing";
import { FC } from "helpers/generic-types";
import { FocusEvent, KeyboardEvent, memo, useCallback, useState } from "react";
import { styled } from "styled-components";

import { FieldContainer, SliderType, ValueType } from "../types";

interface ISliderInputs {
  onChange: (range: number[]) => void;
  onKeyUp?: (value: number) => void;
  range: readonly [number, number];
  minValue: number;
  maxValue: number;
  maxLabel?: string;
  minLabel?: string;
  type: SliderType;
  prefix?: string;
}

const Input = styled(InputField)`
  width: 52px;
  padding: ${Padding.none} ${Padding.xs};
  text-align: center;
  font-variant-numeric: tabular-nums;
`;

const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

const getNextCommittedValue = (
  rawValue: string,
  valueType: ValueType,
  type: SliderType,
  range: readonly [number, number],
  minValue: number,
  maxValue: number,
): number => {
  const parsedValue = Number(rawValue);

  if (!Number.isFinite(parsedValue)) {
    return valueType === ValueType.MIN ? minValue : maxValue;
  }

  if (type === SliderType.Single) {
    return clamp(parsedValue, range[0], range[1]);
  }

  if (valueType === ValueType.MIN) {
    return clamp(parsedValue, range[0], maxValue);
  }

  return clamp(parsedValue, minValue, range[1]);
};

const SliderInputsBase: FC<ISliderInputs> = ({
  type,
  minValue,
  maxValue,
  prefix = "",
  maxLabel = "Max",
  minLabel = "Min",
  onChange,
  onKeyUp,
  range,
}) => {
  const [minDraft, setMinDraft] = useState<string>(String(minValue));
  const [maxDraft, setMaxDraft] = useState<string>(String(maxValue));
  // A field is "dirty" once typed into, until its value commits (blur/
  // Enter). Display shows the draft while dirty, otherwise mirrors the
  // prop value — so slider drags update the inputs on the same commit
  // (no effect lag) without clobbering an in-progress edit.
  const [dirtyMin, setDirtyMin] = useState(false);
  const [dirtyMax, setDirtyMax] = useState(false);

  const minDisplay = dirtyMin ? minDraft : String(minValue);
  const maxDisplay = dirtyMax ? maxDraft : String(maxValue);

  const notifyKeyUp = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      const value = event.currentTarget.valueAsNumber;
      if (!Number.isNaN(value)) {
        onKeyUp?.(value);
      }
    },
    [onKeyUp],
  );

  const commitValue = useCallback(
    (valueType: ValueType) => {
      setDirtyMin(false);
      setDirtyMax(false);

      if (type === SliderType.Single) {
        const nextValue = getNextCommittedValue(
          maxDraft,
          ValueType.MAX,
          type,
          range,
          minValue,
          maxValue,
        );
        setMaxDraft(String(nextValue));

        if (nextValue !== maxValue) {
          onChange([nextValue]);
        }

        return;
      }

      if (valueType === ValueType.MIN) {
        const nextMin = getNextCommittedValue(
          minDraft,
          ValueType.MIN,
          type,
          range,
          minValue,
          maxValue,
        );
        const nextRange: [number, number] = [
          nextMin,
          Math.max(nextMin, maxValue),
        ];

        setMinDraft(String(nextRange[0]));
        setMaxDraft(String(nextRange[1]));

        if (nextRange[0] !== minValue || nextRange[1] !== maxValue) {
          onChange(nextRange);
        }

        return;
      }

      const nextMax = getNextCommittedValue(
        maxDraft,
        ValueType.MAX,
        type,
        range,
        minValue,
        maxValue,
      );
      const nextRange: [number, number] = [
        Math.min(minValue, nextMax),
        nextMax,
      ];

      setMinDraft(String(nextRange[0]));
      setMaxDraft(String(nextRange[1]));

      if (nextRange[0] !== minValue || nextRange[1] !== maxValue) {
        onChange(nextRange);
      }
    },
    [maxDraft, maxValue, minDraft, minValue, onChange, range, type],
  );

  const handleFocus = (valueType: ValueType) => (): void => {
    // Start each edit session from the current prop value.
    if (valueType === ValueType.MIN) {
      setMinDraft(String(minValue));
    } else {
      setMaxDraft(String(maxValue));
    }
  };

  const handleBlur =
    (valueType: ValueType) =>
    (_event: FocusEvent<HTMLInputElement>): void => {
      commitValue(valueType);
    };

  const handleKeyDown =
    (valueType: ValueType) =>
    (event: KeyboardEvent<HTMLInputElement>): void => {
      if (event.key === "Enter") {
        // Prevent implicit form submission when editing inside a form.
        event.preventDefault();
        commitValue(valueType);
      }
    };

  if (type === SliderType.Range) {
    return (
      <>
        <FieldContainer $align="right">
          <Input
            type="number"
            label={minLabel}
            aria-label="Minimum value"
            prefix={prefix}
            inputMode="numeric"
            min={range[0]}
            max={range[1]}
            step={1}
            value={minDisplay}
            onChange={(event) => {
              setMinDraft(event.currentTarget.value);
              setDirtyMin(true);
            }}
            onFocus={handleFocus(ValueType.MIN)}
            onBlur={handleBlur(ValueType.MIN)}
            onKeyDown={handleKeyDown(ValueType.MIN)}
            onKeyUp={notifyKeyUp}
          />
        </FieldContainer>

        <FieldContainer $align="left">
          <Input
            type="number"
            label={maxLabel}
            aria-label="Maximum value"
            prefix={prefix}
            inputMode="numeric"
            min={range[0]}
            max={range[1]}
            step={1}
            value={maxDisplay}
            onChange={(event) => {
              setMaxDraft(event.currentTarget.value);
              setDirtyMax(true);
            }}
            onFocus={handleFocus(ValueType.MAX)}
            onBlur={handleBlur(ValueType.MAX)}
            onKeyDown={handleKeyDown(ValueType.MAX)}
            onKeyUp={notifyKeyUp}
          />
        </FieldContainer>
      </>
    );
  }

  return (
    <Input
      type="number"
      aria-label="Slider value"
      inputMode="numeric"
      min={range[0]}
      max={range[1]}
      step={1}
      value={maxDisplay}
      onChange={(event) => {
        setMaxDraft(event.currentTarget.value);
        setDirtyMax(true);
      }}
      onFocus={handleFocus(ValueType.MAX)}
      onBlur={handleBlur(ValueType.MAX)}
      onKeyDown={handleKeyDown(ValueType.MAX)}
      onKeyUp={notifyKeyUp}
    />
  );
};

export const SliderInputs = memo(SliderInputsBase);

SliderInputs.displayName = "SliderInputs";
