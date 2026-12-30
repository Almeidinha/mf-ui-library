import { Actions, Surface } from "foundation/colors";
import { Radii } from "foundation/radii";
import { FC } from "helpers/generic-types";
import { is } from "helpers/safe-navigation";
import { memo } from "react";
import { css, keyframes, styled } from "styled-components";

const shimmer = keyframes`
  0%   { transform: translateX(-120%); }
  100% { transform: translateX(120%); }
`;

const Track = styled.div<{ $size: string }>`
  width: 100%;
  height: ${({ $size }) => $size};
  background-color: ${Surface.Neutral.Default};
  border-radius: ${Radii.pill};
  overflow: hidden;
`;

const Fill = styled.div<{ $progress: number; $pulse?: boolean }>`
  height: 100%;
  width: ${({ $progress }) => $progress}%;
  background-color: ${Actions.Primary.Default};
  border-radius: inherit;
  position: relative;
  overflow: hidden; /* ensures overlay stays clipped */

  ${({ $pulse }) =>
    $pulse &&
    css`
      &::after {
        content: "";
        position: absolute;
        inset: 0;
        /* a moving highlight that reads as “forward motion” */
        background: linear-gradient(
          90deg,
          transparent 0%,
          rgba(255, 255, 255, 0.22) 50%,
          transparent 100%
        );
        transform: translateX(-120%);
        animation: ${shimmer} 1.2s ease-in-out infinite;
      }

      @media (prefers-reduced-motion: reduce) {
        &::after {
          animation: none;
        }
      }
    `}
`;

type ProgressBarSize = "small" | "medium" | "large";

const SIZE_MAP: Record<ProgressBarSize, string> = {
  small: "8px",
  medium: "16px",
  large: "32px",
};

export type ProgressBarProps = {
  progress: number;
  size?: ProgressBarSize;
  pulse?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

const ProgressBarImpl: FC<ProgressBarProps> = ({
  progress,
  size = "medium",
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  pulse = false,
  ...rest
}) => {
  // NaN renders empty; +/-Infinity clamp to the extremes (the shared
  // clamp helper maps every non-finite value to its minimum).
  const safeProgress = Number.isNaN(progress)
    ? 0
    : Math.min(100, Math.max(0, progress));
  const roundedProgress = Math.round(safeProgress);

  return (
    <Track
      $size={SIZE_MAP[size] ?? SIZE_MAP.medium}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={roundedProgress}
      aria-label={ariaLabel ?? "Progress"}
      aria-labelledby={ariaLabelledBy}
      aria-valuetext={`${roundedProgress}%`}
      {...rest}
    >
      <Fill $progress={safeProgress} $pulse={is(pulse && safeProgress < 100)} />
    </Track>
  );
};

export const ProgressBar = memo(ProgressBarImpl);

ProgressBar.displayName = "ProgressBar";
