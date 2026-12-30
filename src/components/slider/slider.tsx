import { Flex } from "components/layout";
import { Label } from "components/typography";
import { Padding } from "foundation/spacing";
import { FC } from "helpers/generic-types";
import { memo, useCallback, useMemo } from "react";
import { styled } from "styled-components";

import { SliderComponent } from "./components/slider-component";
import { SliderInputs } from "./components/slider-inputs";
import { SliderType } from "./types";

export type SliderProps = {
  min?: number;
  max: number;
  value: number;
  prefix?: string;
  editable?: boolean;
  onChange?: (value: number) => void;
  onKeyUp?: (value: number) => void;
};

const ComponentWrapper = styled(Flex).attrs({
  align: "center",
  justify: "space-around",
})`
  gap: 12px;
  flex-wrap: nowrap;
`;

const SlideWrapper = styled(Flex).attrs({
  align: "center",
  justify: "space-around",
})`
  gap: 12px;
  width: 100%;
`;

const SliderLabel = styled(Label)`
  width: 52px;
  padding: ${Padding.none} ${Padding.xxxs};
  text-align: center;
  font-variant-numeric: tabular-nums;
`;

const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

const getSliderHandleAriaLabel = (): string => "Value";

const SliderImpl: FC<SliderProps> = ({
  min = 0,
  max,
  value,
  prefix = "",
  onChange,
  editable = false,
  onKeyUp,
}) => {
  const domain = useMemo<readonly [number, number]>(() => {
    const lo = Number.isFinite(min) ? min : 0;
    const rawHi = Number.isFinite(max) ? max : lo + 100;
    const hi = Math.max(rawHi, lo);

    // A collapsed domain (min === max) breaks percent math downstream.
    return hi > lo ? [lo, hi] : [lo, lo + 1];
  }, [min, max]);

  const safeValue = useMemo(() => {
    // NaN falls back to the minimum; +/-Infinity clamp to the extremes.
    return Number.isNaN(value) ? domain[0] : clamp(value, domain[0], domain[1]);
  }, [value, domain]);

  const sliderValues = useMemo<readonly [number]>(
    () => [safeValue],
    [safeValue],
  );

  const getHandleAriaValueText = useCallback(
    (currentValue: number): string =>
      prefix ? `${prefix} ${currentValue}` : `${currentValue}`,
    [prefix],
  );

  const handleChange = useCallback(
    (newValues: readonly number[]): void => {
      const nextValue = newValues[0];
      if (typeof nextValue === "number" && nextValue !== safeValue) {
        onChange?.(nextValue);
      }
    },
    [onChange, safeValue],
  );

  const handleInputsChange = useCallback(
    (range: number[]): void => {
      const nextValue = range[0];
      if (typeof nextValue === "number") {
        onChange?.(nextValue);
      }
    },
    [onChange],
  );

  return (
    <ComponentWrapper>
      {prefix ? <Label>{prefix}</Label> : null}

      <SlideWrapper>
        <SliderComponent
          domain={domain}
          values={sliderValues}
          type={SliderType.Single}
          onChange={handleChange}
          getHandleAriaLabel={getSliderHandleAriaLabel}
          getHandleAriaValueText={getHandleAriaValueText}
        />

        {editable ? (
          <SliderInputs
            type={SliderType.Single}
            range={domain}
            minValue={domain[0]}
            maxValue={safeValue}
            onChange={handleInputsChange}
            onKeyUp={onKeyUp}
          />
        ) : (
          <SliderLabel>{safeValue}</SliderLabel>
        )}
      </SlideWrapper>
    </ComponentWrapper>
  );
};

export const Slider = memo(SliderImpl);

Slider.displayName = "Slider";
