import { Actions } from "foundation/colors";
import { safeArray } from "helpers/safe-navigation";
import { forwardRef, SVGAttributes, useId, useMemo } from "react";

export type SparklineProps = Omit<
  SVGAttributes<SVGSVGElement>,
  "width" | "height"
> & {
  data: number[];
  width?: number;
  height?: number;
  /** Width stretches to the container (100%); height stays fixed and the
   *  viewBox scales non-uniformly, so stroke thickness distorts with the
   *  aspect change. */
  responsive?: boolean;
  color?: string;
  strokeWidth?: number;
  /** Fills the area under the line with a soft gradient. */
  showArea?: boolean;
  /** Accessible name. Without it the sparkline is decorative. */
  ariaLabel?: string;
};

type Point = { x: number; y: number };

const PADDING = 2;

const DEFAULT_WIDTH = 120;
const DEFAULT_HEIGHT = 32;
const DEFAULT_STROKE_WIDTH = 1.5;

/** Drops non-finite entries: one NaN/Infinity would poison the min/max
 *  span and turn the whole path into NaN coordinates. */
function sanitizeData(data: number[]): number[] {
  return safeArray(data).filter((value) => Number.isFinite(value));
}

function validDimension(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) && value > 0
    ? value
    : fallback;
}

function getPoints(data: number[], width: number, height: number): Point[] {
  if (data.length === 0) {
    return [];
  }

  // Loop instead of Math.min(...data): spreading a very large series can
  // overflow the call stack.
  let min = Infinity;
  let max = -Infinity;
  for (const value of data) {
    if (value < min) {
      min = value;
    }
    if (value > max) {
      max = value;
    }
  }

  const span = max - min || 1;
  const innerWidth = Math.max(width - PADDING * 2, 0);
  const innerHeight = Math.max(height - PADDING * 2, 0);
  const stepX = data.length > 1 ? innerWidth / (data.length - 1) : 0;

  return data.map((value, index) => ({
    x: PADDING + stepX * index,
    y: PADDING + innerHeight * (1 - (value - min) / span),
  }));
}

function toLinePath(points: Point[]): string {
  return points
    .map((point, index) => {
      const command = index === 0 ? "M" : "L";
      return `${command}${point.x.toFixed(2)},${point.y.toFixed(2)}`;
    })
    .join(" ");
}

function toAreaPath(points: Point[], height: number): string {
  if (points.length < 2) {
    return "";
  }

  const line = toLinePath(points);
  const last = points[points.length - 1];
  const first = points[0];

  return `${line} L${last.x.toFixed(2)},${height - PADDING} L${first.x.toFixed(
    2,
  )},${height - PADDING} Z`;
}

export const Sparkline = forwardRef<SVGSVGElement, SparklineProps>(
  function Sparkline(
    {
      data,
      width,
      height,
      responsive = false,
      color,
      strokeWidth,
      showArea = false,
      ariaLabel,
      ...rest
    },
    ref,
  ) {
    const gradientId = `sparkline-${useId().replace(/:/g, "")}`;

    const resolvedWidth = validDimension(width, DEFAULT_WIDTH);
    const resolvedHeight = validDimension(height, DEFAULT_HEIGHT);
    const resolvedStrokeWidth =
      strokeWidth !== undefined &&
      Number.isFinite(strokeWidth) &&
      strokeWidth >= 0
        ? strokeWidth
        : DEFAULT_STROKE_WIDTH;
    const resolvedColor =
      typeof color === "string" && color.trim() !== ""
        ? color
        : Actions.Primary.Default;

    const points = useMemo(
      () => getPoints(sanitizeData(data), resolvedWidth, resolvedHeight),
      [data, resolvedWidth, resolvedHeight],
    );
    const linePath = points.length > 1 ? toLinePath(points) : "";
    const areaPath = showArea ? toAreaPath(points, resolvedHeight) : "";

    const label =
      typeof ariaLabel === "string" && ariaLabel.trim() !== ""
        ? ariaLabel
        : undefined;

    return (
      <svg
        {...rest}
        ref={ref}
        width={responsive ? "100%" : resolvedWidth}
        height={resolvedHeight}
        viewBox={`0 0 ${resolvedWidth} ${resolvedHeight}`}
        preserveAspectRatio={responsive ? "none" : undefined}
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        fill="none"
      >
        {showArea ? (
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={resolvedColor} stopOpacity={0.24} />
              <stop offset="100%" stopColor={resolvedColor} stopOpacity={0} />
            </linearGradient>
          </defs>
        ) : null}

        {areaPath ? (
          <path d={areaPath} fill={`url(#${gradientId})`} stroke="none" />
        ) : null}

        {linePath ? (
          <path
            d={linePath}
            stroke={resolvedColor}
            strokeWidth={resolvedStrokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : points.length === 1 ? (
          // A lone point has no line to stroke; render a dot so the value
          // is visible regardless of zero-length-subpath support.
          <circle
            cx={points[0].x}
            cy={points[0].y}
            r={Math.max(resolvedStrokeWidth / 2, 1)}
            fill={resolvedColor}
          />
        ) : null}
      </svg>
    );
  },
);
