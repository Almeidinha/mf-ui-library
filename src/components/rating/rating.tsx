import { IconMinor } from "components/icon";
import { Focus, Surface, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Gap } from "foundation/spacing";
import { FC } from "helpers/generic-types";
import { KeyboardEvent, memo, useRef, useState } from "react";
import { css, styled } from "styled-components";

export type RatingSize = "small" | "medium" | "large";

export type RatingProps = {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  max?: number;
  readOnly?: boolean;
  disabled?: boolean;
  size?: RatingSize;
  /** Accessible name for the rating group. */
  label?: string;
  className?: string;
};

const SIZE_MAP: Record<RatingSize, number> = {
  small: 16,
  medium: 20,
  large: 28,
};

const starSizingStyles = css<{ $size: RatingSize }>`
  --rating-size: ${({ $size }) => SIZE_MAP[$size] ?? SIZE_MAP.medium}px;

  i {
    width: var(--rating-size);
    height: var(--rating-size);
  }
`;

const Root = styled.div<{ $size: RatingSize }>`
  display: inline-flex;
  align-items: center;
  gap: ${Gap.xxxs};

  ${starSizingStyles}
`;

const StarButton = styled.button.attrs({ type: "button" })<{
  $filled: boolean;
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  min-height: 32px;
  padding: 2px;
  border: 0;
  border-radius: ${Radii.xs};
  background: transparent;
  cursor: pointer;
  /* The icon's BoundingBox sets its own color from --icon-color, so the
     star colour must go through the custom property, not inheritance. */
  --icon-color: ${({ $filled }) =>
    $filled ? TextColors.Warning : TextColors.Soft};

  &:hover:not(:disabled) {
    --icon-color: ${Surface.Warning.Active};
  }

  &:focus-visible {
    outline: 2px solid ${Focus.Default};
    outline-offset: 1px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  /* The icon's own Svg styles pin fill:none on the element itself, so
     this needs a class-level selector to win: a plain descendant svg
     rule loses on specificity and filled stars rendered unfilled. */
  ${({ $filled }) =>
    $filled &&
    css`
      svg[class] {
        fill: currentColor;
      }
    `}
`;

const ReadOnlyRoot = styled.span<{ $size: RatingSize }>`
  display: inline-flex;
  align-items: center;
  /* Same gap as the interactive row; the 32px cells on ReadOnlyStar
     supply the rest of the pitch, mirroring the button hit-boxes. */
  gap: ${Gap.xxxs};

  ${starSizingStyles}
`;

const ReadOnlyStar = styled.span<{ $filled: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  /* Same 32px cell the interactive buttons occupy, so toggling readOnly
     doesn't change the component's height (32px vs the bare glyph). */
  min-width: 32px;
  min-height: 32px;
  /* See StarButton: star colour goes through --icon-color. */
  --icon-color: ${({ $filled }) =>
    $filled ? TextColors.Warning : TextColors.Soft};

  /* See StarButton: the icon Svg pins fill:none on itself, so an
     element+class selector is needed for the filled colour to win. */
  ${({ $filled }) =>
    $filled &&
    css`
      svg[class] {
        fill: currentColor;
      }
    `}
`;

const RatingImpl: FC<RatingProps> = ({
  value,
  defaultValue = 0,
  onChange,
  max = 5,
  readOnly = false,
  disabled = false,
  size = "medium",
  label = "Rating",
  className,
}) => {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [hovered, setHovered] = useState<number | undefined>(undefined);
  const starRefs = useRef(new Map<number, HTMLButtonElement | null>());
  const isControlled = value !== undefined;
  const rawCurrent = isControlled ? value : internalValue;
  const safeMax = Number.isFinite(max) && max >= 1 ? Math.trunc(max) : 5;
  const current = Number.isFinite(rawCurrent)
    ? Math.min(Math.max(Math.trunc(rawCurrent), 0), safeMax)
    : 0;
  const stars = Array.from({ length: safeMax }, (_, index) => index + 1);

  const select = (next: number) => {
    if (disabled || readOnly) {
      return;
    }

    if (!isControlled) {
      setInternalValue(next);
    }

    onChange?.(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || readOnly) {
      return;
    }

    const rtl =
      window.getComputedStyle(event.currentTarget).direction === "rtl";
    let next = current;

    switch (event.key) {
      case "ArrowRight":
        next = current + (rtl ? -1 : 1);
        break;
      case "ArrowLeft":
        next = current + (rtl ? 1 : -1);
        break;
      case "ArrowUp":
        next = current + 1;
        break;
      case "ArrowDown":
        next = current - 1;
        break;
      case "Home":
        next = 1;
        break;
      case "End":
        next = safeMax;
        break;
      default:
        return;
    }

    event.preventDefault();
    const clampedNext = Math.min(Math.max(next, 1), safeMax);
    select(clampedNext);
    // APG radiogroup: focus follows the selection so the newly checked
    // radio is the one screen readers and keyboard users land on.
    starRefs.current.get(clampedNext)?.focus();
  };

  if (readOnly) {
    return (
      <ReadOnlyRoot
        className={className}
        $size={size}
        role="img"
        aria-label={`${label}: ${current} out of ${safeMax} stars`}
      >
        {stars.map((star) => (
          <ReadOnlyStar key={star} $filled={star <= current}>
            <IconMinor.StarSolid />
          </ReadOnlyStar>
        ))}
      </ReadOnlyRoot>
    );
  }

  return (
    <Root
      className={className}
      $size={size}
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      onMouseLeave={() => setHovered(undefined)}
      onKeyDown={handleKeyDown}
    >
      {stars.map((star) => {
        const filled = star <= (hovered ?? current);

        return (
          <StarButton
            key={star}
            ref={(element) => {
              if (element) {
                starRefs.current.set(star, element);
              } else {
                starRefs.current.delete(star);
              }
            }}
            role="radio"
            aria-checked={star === current}
            aria-label={`${star} of ${safeMax}`}
            tabIndex={
              star === current || (current === 0 && star === 1) ? 0 : -1
            }
            disabled={disabled}
            $filled={filled}
            onMouseEnter={() => setHovered(star)}
            onClick={() => select(star)}
          >
            <IconMinor.StarSolid />
          </StarButton>
        );
      })}
    </Root>
  );
};

export const Rating = memo(RatingImpl);

Rating.displayName = "Rating";
