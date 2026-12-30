import { Flex } from "components/layout";
import { Label } from "components/typography";
import { Margin, Padding } from "foundation/spacing";
import { FC } from "helpers/generic-types";
import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { styled } from "styled-components";

import { BarChartComponent } from "./components/bar-chart";
import { SliderComponent } from "./components/slider-component";
import { SliderInputs } from "./components/slider-inputs";
import { FieldContainer, SliderType } from "./types";

export type RangeSliderProps = {
  data?: number[];
  editable?: boolean;
  prefix?: string;
  min?: number;
  max?: number;
  graphHeight?: number;
  maxLabel?: string;
  minLabel?: string;
  values: number[];
  onChange?: (value: number[]) => void;
  onKeyUp?: (value: number) => void;
};

const GridContainer = styled(Flex).attrs({
  align: "center",
  justify: "space-around",
})`
  margin-top: ${Margin.s};
  justify-content: space-around;
  width: 100%;
  flex-wrap: nowrap;
  gap: 24px;
`;

const ComponentWrapper = styled.div`
  display: flex;
  flex-direction: column;
`;

const ValueLabel = styled(Label)`
  width: 52px;
  padding: ${Padding.none} ${Padding.xxxs};
  text-align: center;
  font-variant-numeric: tabular-nums;
`;

const SlideWrapper = styled(Flex).attrs({
  align: "center",
  justify: "space-around",
})`
  gap: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
`;

const ChartContainer = styled.div<{ $height: number }>`
  height: ${({ $height }) => $height}px;
  /* Keeps the graph aligned with the LTR numeric slider scale. */
  direction: ltr;
`;

const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

const getDomainFromData = (data: number[]): readonly [number, number] => {
  let currentMin = Infinity;
  let currentMax = -Infinity;

  for (const value of data) {
    // Non-finite samples would poison the domain (NaN propagates).
    if (!Number.isFinite(value)) {
      continue;
    }
    if (value < currentMin) {
      currentMin = value;
    }
    if (value > currentMax) {
      currentMax = value;
    }
  }

  return Number.isFinite(currentMin) ? [currentMin, currentMax] : [0, 100];
};

const normalizeRangeValues = (
  values: number[],
  range: readonly [number, number],
): readonly [number, number] => {
  const [rangeMin, rangeMax] = range;
  const rawMin = values[0] ?? rangeMin;
  const rawMax = values[1] ?? rangeMax;
  // NaN falls back to the bound; +/-Infinity clamp naturally below.
  const safeRawMin = Number.isNaN(rawMin) ? rangeMin : rawMin;
  const safeRawMax = Number.isNaN(rawMax) ? rangeMax : rawMax;

  const nextMin = clamp(Math.min(safeRawMin, safeRawMax), rangeMin, rangeMax);
  const nextMax = clamp(Math.max(safeRawMin, safeRawMax), rangeMin, rangeMax);

  return [nextMin, nextMax];
};

const normalizeUpdateValues = (
  values: ReadonlyArray<number>,
  range: readonly [number, number],
): readonly [number, number] => {
  const [rangeMin, rangeMax] = range;
  const rawMin = values[0] ?? rangeMin;
  const rawMax = values[1] ?? rangeMax;

  return normalizeRangeValues([rawMin, rawMax], range);
};

type RangeValuesProps = {
  editable: boolean;
  range: readonly [number, number];
  safeValues: readonly [number, number];
  prefix: string;
  minLabel?: string;
  maxLabel?: string;
  onChange: (values: readonly number[]) => void;
  onKeyUp?: (value: number) => void;
};

const RangeValues = memo((props: RangeValuesProps) => {
  const {
    editable,
    range,
    safeValues,
    prefix,
    minLabel,
    maxLabel,
    onChange,
    onKeyUp,
  } = props;

  return (
    <GridContainer>
      {editable ? (
        <SliderInputs
          type={SliderType.Range}
          range={range}
          minValue={safeValues[0]}
          maxValue={safeValues[1]}
          prefix={prefix}
          minLabel={minLabel}
          maxLabel={maxLabel}
          onChange={(rangeValues) => onChange(rangeValues)}
          onKeyUp={onKeyUp}
        />
      ) : (
        <>
          <FieldContainer $align="right">
            <ValueLabel>
              {prefix ? `${prefix} ${safeValues[0]}` : safeValues[0]}
            </ValueLabel>
          </FieldContainer>

          <FieldContainer $align="left">
            <ValueLabel>
              {prefix ? `${prefix} ${safeValues[1]}` : safeValues[1]}
            </ValueLabel>
          </FieldContainer>
        </>
      )}
    </GridContainer>
  );
});

RangeValues.displayName = "RangeValues";

const getRangeHandleAriaLabel = (index: number): string =>
  index === 0 ? "Minimum value" : "Maximum value";

type PreviewState = {
  values: readonly [number, number];
  range: readonly [number, number];
};

const RangeSliderImpl: FC<RangeSliderProps> = ({
  min = 0,
  max = 100,
  values,
  prefix = "",
  graphHeight = 100,
  editable = false,
  data,
  maxLabel,
  minLabel,
  onChange,
  onKeyUp,
}) => {
  const hasData = Array.isArray(data) && data.length > 0;

  const range = useMemo<readonly [number, number]>(() => {
    const [rawMin, rawMax] =
      hasData && data ? getDomainFromData(data) : [min, max];
    const lo = Math.min(rawMin, rawMax);
    const hi = Math.max(rawMin, rawMax);

    // A collapsed domain (min === max) breaks percent math downstream.
    return hi > lo ? [lo, hi] : [lo, lo + 1];
  }, [data, hasData, min, max]);

  const safeValues = useMemo(() => {
    return normalizeRangeValues(values, range);
  }, [values, range]);

  // Preview highlights are tagged with the range they were computed for;
  // a stale preview from a previous domain is ignored by construction.
  const [preview, setPreview] = useState<PreviewState | null>(null);

  const rafIdRef = useRef<number | null>(null);
  const pendingPreviewRef = useRef<PreviewState | null>(null);
  const latestRangeRef = useRef(range);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  useLayoutEffect(() => {
    latestRangeRef.current = range;
  });

  const highlight = useMemo<readonly number[]>(() => {
    return preview && preview.range === range ? preview.values : safeValues;
  }, [preview, range, safeValues]);

  const schedulePreviewUpdate = useCallback(
    (nextValues: readonly [number, number]): void => {
      if (!hasData) {
        return;
      }

      pendingPreviewRef.current = {
        values: nextValues,
        range: latestRangeRef.current,
      };

      if (rafIdRef.current !== null) {
        return;
      }

      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        const pending = pendingPreviewRef.current;
        pendingPreviewRef.current = null;
        if (pending && pending.range === latestRangeRef.current) {
          setPreview(pending);
        }
      });
    },
    [hasData],
  );

  const handleChange = useCallback(
    (newValues: readonly number[]): void => {
      const nextValues = normalizeUpdateValues(newValues, range);
      pendingPreviewRef.current = null;
      setPreview(null);
      onChange?.([nextValues[0], nextValues[1]]);
    },
    [onChange, range],
  );

  const getHandleAriaValueText = useCallback(
    (currentValue: number): string =>
      prefix ? `${prefix} ${currentValue}` : `${currentValue}`,
    [prefix],
  );

  const handleUpdate = useCallback(
    (newValues: readonly number[]): void => {
      if (!hasData) {
        return;
      }

      const nextValues = normalizeUpdateValues(newValues, range);
      schedulePreviewUpdate(nextValues);
    },
    [hasData, range, schedulePreviewUpdate],
  );

  if (!hasData && (!Number.isFinite(min) || !Number.isFinite(max))) {
    return null;
  }

  return (
    <ComponentWrapper>
      {hasData && data ? (
        <ChartContainer
          $height={graphHeight}
          aria-hidden="true"
          ref={(element) => {
            // React 18 doesn't know the `inert` prop, so set it on the node:
            // the graph is decorative and must not trap focus.
            if (element) {
              element.inert = true;
            }
          }}
        >
          <BarChartComponent data={data} highlight={highlight} domain={range} />
        </ChartContainer>
      ) : null}

      <SlideWrapper>
        <SliderComponent
          domain={range}
          values={safeValues}
          type={SliderType.Range}
          onChange={handleChange}
          onUpdate={hasData ? handleUpdate : undefined}
          getHandleAriaLabel={getRangeHandleAriaLabel}
          getHandleAriaValueText={getHandleAriaValueText}
        />

        <RangeValues
          editable={editable}
          range={range}
          safeValues={safeValues}
          prefix={prefix}
          minLabel={minLabel}
          maxLabel={maxLabel}
          onChange={handleChange}
          onKeyUp={onKeyUp}
        />
      </SlideWrapper>
    </ComponentWrapper>
  );
};

export const RangeSlider = memo(RangeSliderImpl);

RangeSlider.displayName = "RangeSlider";
