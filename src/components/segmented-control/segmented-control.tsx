import { Borders, Focus, Surface, TextColors } from "foundation/colors";
import { Motion, transition } from "foundation/motion";
import { Radii } from "foundation/radii";
import { shadowSm } from "foundation/shadows";
import { TypographyStyles } from "foundation/typography";
import { is } from "helpers/safe-navigation";
import {
  KeyboardEvent,
  ReactElement,
  ReactNode,
  useRef,
  useState,
} from "react";
import { css, RuleSet, styled } from "styled-components";

export type SegmentedControlSize = "small" | "medium" | "large";

export type SegmentedControlOption<T extends string = string> = {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
};

export type SegmentedControlProps<T extends string = string> = {
  options: SegmentedControlOption<T>[];
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  size?: SegmentedControlSize;
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
};

const SEGMENT_SIZE: Record<SegmentedControlSize, RuleSet<object>> = {
  small: css`
    padding: 2px 8px;
    font-size: 12px;
  `,
  medium: css`
    padding: 4px 12px;
    font-size: 14px;
  `,
  large: css`
    padding: 6px 16px;
    font-size: 16px;
  `,
};

const Root = styled.div<{
  $fullWidth: boolean;
  $disabled: boolean;
}>`
  display: inline-flex;
  align-items: stretch;
  gap: 2px;
  padding: 2px;
  box-sizing: border-box;
  width: ${({ $fullWidth }) => ($fullWidth ? "100%" : "fit-content")};
  border: 1px solid ${Borders.Default.Default};
  border-radius: ${Radii.md};
  background: ${Surface.Default.Muted};
  opacity: ${({ $disabled }) => (is($disabled) ? 0.6 : 1)};
`;

const Segment = styled.button<{
  $checked: boolean;
  $fullWidth: boolean;
  $size: SegmentedControlSize;
}>`
  appearance: none;
  border: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex: ${({ $fullWidth }) => ($fullWidth ? "1 1 0" : "0 0 auto")};
  min-width: 0;
  min-height: 32px;
  box-sizing: border-box;
  cursor: pointer;
  ${TypographyStyles.Label};
  ${({ $size }) => SEGMENT_SIZE[$size]}

  background: ${({ $checked }) =>
    $checked ? Surface.Default.Default : "transparent"};
  color: ${({ $checked }) =>
    $checked ? TextColors.Default : TextColors.Muted};
  ${({ $checked }) => ($checked ? shadowSm : "")}
  border-radius: ${Radii.sm};
  transition: ${transition(["background-color", "color", "box-shadow"], {
    duration: Motion.duration.fast,
  })};

  &:hover:not(:disabled) {
    color: ${TextColors.Default};
  }

  &:focus-visible {
    outline: 2px solid ${Focus.Default};
    outline-offset: 1px;
  }

  &:disabled {
    cursor: not-allowed;
  }
`;

function getEnabledIndexes<T extends string>(
  options: SegmentedControlOption<T>[],
): number[] {
  return options.reduce<number[]>((indexes, option, index) => {
    if (!option.disabled) {
      indexes.push(index);
    }
    return indexes;
  }, []);
}

export function SegmentedControl<T extends string = string>({
  options,
  value,
  defaultValue,
  onChange,
  size = "medium",
  fullWidth = false,
  disabled = false,
  className,
  "aria-label": ariaLabel,
}: SegmentedControlProps<T>): ReactElement {
  const [internalValue, setInternalValue] = useState<T | undefined>(
    () => defaultValue ?? options[0]?.value,
  );
  const rootRef = useRef<HTMLDivElement | null>(null);
  const isControlled = value !== undefined;
  const selectedValue = isControlled ? value : internalValue;

  const select = (option: SegmentedControlOption<T>) => {
    if (disabled || option.disabled) {
      return;
    }

    if (!isControlled) {
      setInternalValue(option.value);
    }

    onChange?.(option.value);
  };

  const moveTo = (direction: 1 | -1) => {
    const enabled = getEnabledIndexes(options);

    if (enabled.length === 0) {
      return;
    }

    const currentIndex = options.findIndex(
      (option) => option.value === selectedValue,
    );
    const positionInEnabled = enabled.indexOf(currentIndex);
    const nextPosition =
      (positionInEnabled + direction + enabled.length) % enabled.length;
    const nextOption = options[enabled[nextPosition]];

    select(nextOption);
    rootRef.current
      ?.querySelector<HTMLButtonElement>(`[data-value="${nextOption.value}"]`)
      ?.focus();
  };

  const moveToEdge = (edge: "first" | "last") => {
    const enabled = getEnabledIndexes(options);

    if (enabled.length === 0) {
      return;
    }

    const nextOption =
      options[edge === "first" ? enabled[0] : enabled[enabled.length - 1]];

    select(nextOption);
    rootRef.current
      ?.querySelector<HTMLButtonElement>(`[data-value="${nextOption.value}"]`)
      ?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const isRtl =
      rootRef.current !== null &&
      window.getComputedStyle(rootRef.current).direction === "rtl";

    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        moveTo(isRtl ? -1 : 1);
        break;
      case "ArrowLeft":
        event.preventDefault();
        moveTo(isRtl ? 1 : -1);
        break;
      case "ArrowDown":
        event.preventDefault();
        moveTo(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveTo(-1);
        break;
      case "Home":
        event.preventDefault();
        moveToEdge("first");
        break;
      case "End":
        event.preventDefault();
        moveToEdge("last");
        break;
      default:
        break;
    }
  };

  return (
    <Root
      ref={rootRef}
      role="radiogroup"
      aria-label={ariaLabel}
      className={className}
      onKeyDown={handleKeyDown}
      $fullWidth={fullWidth}
      $disabled={disabled}
    >
      {options.map((option, index) => {
        const checked = option.value === selectedValue;
        const isDisabled = disabled || option.disabled;
        const isFirstEnabled = getEnabledIndexes(options)[0] === index;

        return (
          <Segment
            key={option.value}
            type="button"
            role="radio"
            data-value={option.value}
            aria-checked={checked}
            aria-disabled={isDisabled || undefined}
            disabled={isDisabled}
            tabIndex={checked || (!selectedValue && isFirstEnabled) ? 0 : -1}
            $checked={checked}
            $fullWidth={fullWidth}
            $size={size}
            onClick={() => select(option)}
          >
            {option.icon}
            {option.label}
          </Segment>
        );
      })}
    </Root>
  );
}
