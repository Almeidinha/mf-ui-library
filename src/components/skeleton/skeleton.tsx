import { Surface } from "foundation/colors";
import { Radii } from "foundation/radii";
import { toCssSize } from "helpers/css-helpers";
import { forwardRef, HTMLAttributes } from "react";
import { css, keyframes, styled } from "styled-components";

type SkeletonVariant = "text" | "circular" | "rectangular" | "rounded";
type SkeletonAnimation = "pulse" | "wave" | false;

export type SkeletonProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: SkeletonVariant;
  animation?: SkeletonAnimation;
  width?: number | string;
  height?: number | string;
};

const pulse = keyframes`
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
  100% {
    opacity: 1;
  }
`;

const wave = keyframes`
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
`;

const BORDER_RADIUS: Record<SkeletonVariant, string> = {
  text: Radii.sm,
  circular: Radii.circle,
  rectangular: Radii.sm,
  rounded: Radii.lg,
};

const SkeletonRoot = styled.span<{
  $variant: SkeletonVariant;
  $animation: SkeletonAnimation;
  $width: string;
  $height: string;
}>`
  position: relative;
  display: block;
  overflow: hidden;
  background-color: ${Surface.Neutral.Default};
  width: ${({ $width }) => $width};
  height: ${({ $height }) => $height};
  border-radius: ${({ $variant }) => BORDER_RADIUS[$variant]};

  ${({ $variant }) =>
    $variant === "text" &&
    css`
      transform: scale(1, 0.6);
      transform-origin: 0 60%;
      margin-top: 0;
      margin-bottom: 0;
    `}

  ${({ $animation }) =>
    $animation === "pulse" &&
    css`
      animation: ${pulse} 1.5s ease-in-out 0.5s infinite;
    `}

  ${({ $animation }) =>
    $animation === "wave" &&
    css`
      &::after {
        content: "";
        position: absolute;
        inset: 0;
        transform: translateX(-100%);
        background: linear-gradient(
          90deg,
          transparent,
          ${Surface.Default.Hover},
          transparent
        );
        animation: ${wave} 1.6s linear 0.5s infinite;
      }
    `}

  @media (prefers-reduced-motion: reduce) {
    animation: none;

    &::after {
      animation: none;
    }
  }
`;

/** Invalid sizes (negative, non-finite, empty) resolve to undefined so the
 *  variant fallback applies instead of emitting dropped invalid CSS. */
function validSize(value?: number | string): string | undefined {
  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 ? `${value}px` : undefined;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed !== "" && !trimmed.startsWith("-")
      ? toCssSize(trimmed)
      : undefined;
  }

  return undefined;
}

export const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(
  function Skeleton(
    { variant = "text", animation = "wave", width, height, ...rest },
    ref,
  ) {
    const resolvedWidth =
      validSize(width) ??
      (variant === "circular" ? (validSize(height) ?? "40px") : "100%");
    const resolvedHeight =
      validSize(height) ??
      (variant === "text"
        ? "1em"
        : variant === "circular"
          ? (validSize(width) ?? "40px")
          : "auto");

    return (
      <SkeletonRoot
        {...rest}
        ref={ref}
        aria-hidden="true"
        $variant={variant}
        $animation={animation}
        $width={resolvedWidth}
        $height={resolvedHeight}
      />
    );
  },
);
