import { Surface, TextColors } from "foundation/colors";
import { BLUE } from "foundation/colors/base-palette";
import { Radii } from "foundation/radii";
import { Gap } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { FC } from "helpers/generic-types";
import { useMemo } from "react";
import { styled } from "styled-components";

export type HeatmapDatum = {
  /** Local date, YYYY-MM-DD. */
  date: string;
  value: number;
};

export type HeatmapProps = {
  data: HeatmapDatum[];
  /** First day to render (inclusive). Defaults to the earliest datum. */
  startDate?: string;
  /** Last day to render (inclusive). Defaults to the latest datum. */
  endDate?: string;
  /** Scale from lowest to highest, one color per step. */
  colors?: string[];
  cellSize?: number;
  cellGap?: number;
  showLegend?: boolean;
  showMonthLabels?: boolean;
  showWeekdayLabels?: boolean;
  ariaLabel?: string;
  /** Text for a cell's native tooltip. */
  tooltipFormatter?: (datum: HeatmapDatum | undefined) => string;
  className?: string;
};

const DEFAULT_COLORS = [
  Surface.Selected.Soft,
  BLUE[200],
  BLUE[400],
  BLUE[500],
  BLUE[600],
];

const WEEKDAY_LABELS = [
  { key: "sun", label: "" },
  { key: "mon", label: "Mon" },
  { key: "tue", label: "" },
  { key: "wed", label: "Wed" },
  { key: "thu", label: "" },
  { key: "fri", label: "Fri" },
  { key: "sat", label: "" },
];
const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const Root = styled.div`
  display: inline-flex;
  flex-direction: column;
  gap: ${Gap.xs};
  direction: ltr;
  max-width: 100%;
  overflow-x: auto;
`;

const GridRow = styled.div`
  display: flex;
  gap: ${Gap.xxs};
`;

const Labels = styled.div<{ $cellSize: number; $cellGap: number }>`
  display: flex;
  flex-direction: column;
  gap: ${({ $cellGap }) => $cellGap}px;
  padding-top: ${({ $cellSize }) => $cellSize + 4}px;
  color: ${TextColors.Muted};
`;

const WeekdayLabel = styled.span<{
  $cellSize: number;
  $cellGap: number;
}>`
  ${TypographyStyles.Caption};
  height: ${({ $cellSize }) => $cellSize}px;
  line-height: ${({ $cellSize }) => $cellSize}px;
  margin-bottom: ${({ $cellGap }) => $cellGap}px;
  font-size: 10px;
`;

const Chart = styled.div`
  display: flex;
  flex-direction: column;
`;

const MonthRow = styled.div<{ $cellSize: number; $cellGap: number }>`
  display: flex;
  height: ${({ $cellSize }) => $cellSize}px;
  margin-bottom: 4px;
  color: ${TextColors.Muted};
  font-size: 10px;
  line-height: ${({ $cellSize }) => $cellSize}px;
`;

const MonthLabel = styled.span<{
  $weeks: number;
  $cellSize: number;
  $cellGap: number;
}>`
  width: ${({ $weeks, $cellSize, $cellGap }) =>
    $weeks * $cellSize + Math.max($weeks - 1, 0) * $cellGap}px;
  flex: none;
  white-space: nowrap;
  overflow: hidden;
`;

const Weeks = styled.div<{ $cellGap: number }>`
  display: flex;
  gap: ${({ $cellGap }) => $cellGap}px;
`;

const Week = styled.div<{ $cellGap: number }>`
  display: flex;
  flex-direction: column;
  gap: ${({ $cellGap }) => $cellGap}px;
`;

const Cell = styled.div<{
  $size: number;
  $color: string;
  $empty: boolean;
}>`
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  border-radius: ${Radii.xs};
  background: ${({ $color, $empty }) => ($empty ? "transparent" : $color)};
  outline: 1px solid
    ${({ $empty }) => ($empty ? "transparent" : "rgba(0, 0, 0, 0.04)")};
  outline-offset: -1px;
`;

const Legend = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  justify-content: flex-end;
  color: ${TextColors.Muted};
  font-size: 10px;
`;

const LegendCell = styled.span<{ $color: string; $size: number }>`
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  border-radius: ${Radii.xs};
  background: ${({ $color }) => $color};
`;

function parseDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function toIsoDate(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export const Heatmap: FC<HeatmapProps> = ({
  data,
  startDate,
  endDate,
  colors = DEFAULT_COLORS,
  cellSize = 12,
  cellGap = 3,
  showLegend = true,
  showMonthLabels = true,
  showWeekdayLabels = true,
  ariaLabel,
  tooltipFormatter,
  className,
}) => {
  const { weeks, monthMarkers, maxValue, values } = useMemo(() => {
    const valueByDate = new Map(data.map((datum) => [datum.date, datum.value]));
    const sortedDates = data.map((datum) => datum.date).sort();
    const first = parseDate(
      startDate ?? sortedDates[0] ?? toIsoDate(new Date()),
    );
    const last = parseDate(
      endDate ?? sortedDates[sortedDates.length - 1] ?? toIsoDate(new Date()),
    );

    // Start on the Sunday of the first week.
    const gridStart = addDays(first, -first.getDay());
    const weekCount =
      Math.floor((last.getTime() - gridStart.getTime()) / 86400000 / 7) + 1;

    const builtWeeks: { date: string; inRange: boolean }[][] = [];
    const markers: { label: string; week: number }[] = [];
    let lastMonth = -1;

    for (let week = 0; week < weekCount; week += 1) {
      const days: { date: string; inRange: boolean }[] = [];

      for (let day = 0; day < 7; day += 1) {
        const date = addDays(gridStart, week * 7 + day);
        const inRange = date >= first && date <= last;

        days.push({ date: toIsoDate(date), inRange });

        if (inRange && day === 0 && date.getMonth() !== lastMonth) {
          lastMonth = date.getMonth();
          markers.push({ label: MONTH_LABELS[lastMonth], week });
        }
      }

      builtWeeks.push(days);
    }

    return {
      weeks: builtWeeks,
      monthMarkers: markers,
      maxValue: Math.max(1, ...data.map((datum) => datum.value)),
      values: valueByDate,
    };
  }, [data, startDate, endDate]);

  const getColor = (date: string): string => {
    const value = values.get(date);

    if (value === undefined) {
      return Surface.Default.Muted;
    }

    const step = Math.min(
      colors.length - 1,
      Math.max(0, Math.ceil((value / maxValue) * (colors.length - 1))),
    );

    return colors[step];
  };

  const defaultTooltip = (datum: HeatmapDatum | undefined) =>
    datum ? `${datum.date}: ${datum.value}` : "";

  const flatDates = weeks.flat().filter((day) => day.inRange);
  const firstDate = flatDates[0]?.date ?? "";
  const lastDate = flatDates[flatDates.length - 1]?.date ?? "";
  const summary =
    ariaLabel ??
    `Heatmap with ${data.length} entries from ${firstDate} to ${lastDate}`;

  return (
    <Root className={className}>
      <GridRow>
        {showWeekdayLabels ? (
          <Labels $cellSize={cellSize} $cellGap={cellGap} aria-hidden="true">
            {WEEKDAY_LABELS.map((weekday) => (
              <WeekdayLabel
                key={weekday.key}
                $cellSize={cellSize}
                $cellGap={cellGap}
              >
                {weekday.label}
              </WeekdayLabel>
            ))}
          </Labels>
        ) : null}

        <Chart role="img" aria-label={summary}>
          {showMonthLabels ? (
            <MonthRow
              $cellSize={cellSize}
              $cellGap={cellGap}
              aria-hidden="true"
            >
              {monthMarkers.map((marker, index) => {
                const nextWeek = monthMarkers[index + 1]?.week ?? weeks.length;

                return (
                  <MonthLabel
                    key={`${marker.label}-${marker.week}`}
                    $weeks={nextWeek - marker.week}
                    $cellSize={cellSize}
                    $cellGap={cellGap}
                  >
                    {marker.label}
                  </MonthLabel>
                );
              })}
            </MonthRow>
          ) : null}

          <Weeks $cellGap={cellGap}>
            {weeks.map((week) => {
              const weekKey = week.find((day) => day.inRange)?.date ?? "week";

              return (
                <Week key={weekKey} $cellGap={cellGap}>
                  {week.map(({ date, inRange }) => {
                    const value = inRange ? values.get(date) : undefined;

                    return (
                      <Cell
                        key={date}
                        $size={cellSize}
                        $color={inRange ? getColor(date) : "transparent"}
                        $empty={!inRange || value === undefined}
                        title={
                          !inRange
                            ? undefined
                            : tooltipFormatter
                              ? tooltipFormatter({ date, value: value ?? 0 })
                              : value === undefined
                                ? undefined
                                : defaultTooltip({ date, value })
                        }
                      />
                    );
                  })}
                </Week>
              );
            })}
          </Weeks>
        </Chart>
      </GridRow>

      {showLegend ? (
        <Legend aria-hidden="true">
          <span>Less</span>
          {colors.map((color) => (
            <LegendCell key={color} $color={color} $size={cellSize} />
          ))}
          <span>More</span>
        </Legend>
      ) : null}
    </Root>
  );
};
