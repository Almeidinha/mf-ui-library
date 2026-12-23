import { IconMinor } from "components/icon";
import { Focus, Surface, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Gap } from "foundation/spacing";
import { FC } from "helpers/generic-types";
import { KeyboardEvent, useState } from "react";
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

const Root = styled.div<{ $size: RatingSize }>`
  display: inline-flex;
  align-items: center;
  gap: ${Gap.xxxs};

  --rating-size: ${({ $size }) => SIZE_MAP[$size]}px;

  i {
    width: var(--rating-size);
    height: var(--rating-size);
  }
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
  color: ${({ $filled }) => ($filled ? TextColors.Warning : TextColors.Soft)};

  &:hover:not(:disabled) {
    color: ${Surface.Warning.Active};
  }

  &:focus-visible {
    outline: 2px solid ${Focus.Default};
    outline-offset: 1px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  ${({ $filled }) =>
    $filled &&
    css`
      svg {
        fill: currentColor;
      }
    `}
`;

const ReadOnlyRoot = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${Gap.xxxs};
  color: ${TextColors.Warning};
`;

export const Rating: FC<RatingProps> = ({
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
  const isControlled = value !== undefined;
  const current = isControlled ? value : internalValue;
  const stars = Array.from({ length: max }, (_, index) => index + 1);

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
        next = max;
        break;
      default:
        return;
    }

    event.preventDefault();
    select(Math.min(Math.max(next, 1), max));
  };

  if (readOnly) {
    return (
      <ReadOnlyRoot
        className={className}
        role="img"
        aria-label={`${current} out of ${max} stars`}
      >
        {stars.map((star) => (
          <IconMinor.StarSolid key={star} />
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
            role="radio"
            aria-checked={star === current}
            aria-label={`${star} of ${max}`}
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
