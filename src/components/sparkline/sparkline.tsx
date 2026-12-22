import { Actions } from "foundation/colors";
import { FC } from "helpers/generic-types";
import { useId } from "react";

export type SparklineProps = {
  data: number[];
  width?: number;
  height?: number;
  /** Stretches the SVG to the container width (the viewBox keeps the shape). */
  responsive?: boolean;
  color?: string;
  strokeWidth?: number;
  /** Fills the area under the line with a soft gradient. */
  showArea?: boolean;
  /** Accessible name. Without it the sparkline is decorative. */
  ariaLabel?: string;
  className?: string;
};

type Point = { x: number; y: number };

const PADDING = 2;

function getPoints(data: number[], width: number, height: number): Point[] {
  if (data.length === 0) {
    return [];
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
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

export const Sparkline: FC<SparklineProps> = ({
  data,
  width = 120,
  height = 32,
  responsive = false,
  color = Actions.Primary.Default,
  strokeWidth = 1.5,
  showArea = false,
  ariaLabel,
  className,
}) => {
  const gradientId = `sparkline-${useId().replace(/:/g, "")}`;
  const points = getPoints(data, width, height);
  const linePath = toLinePath(points);
  const areaPath = showArea ? toAreaPath(points, height) : "";

  return (
    <svg
      className={className}
      width={responsive ? "100%" : width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio={responsive ? "none" : undefined}
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      fill="none"
    >
      {showArea ? (
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.24} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
      ) : null}

      {areaPath ? (
        <path d={areaPath} fill={`url(#${gradientId})`} stroke="none" />
      ) : null}

      {linePath ? (
        <path
          d={linePath}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
    </svg>
  );
};
