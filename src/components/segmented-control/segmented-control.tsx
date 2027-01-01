import { Borders, Focus, Surface, TextColors } from "foundation/colors";
import { Motion, transition } from "foundation/motion";
import { Radii } from "foundation/radii";
import { shadowSm } from "foundation/shadows";
import { TypographyStyles } from "foundation/typography";
import { is } from "helpers/safe-navigation";
import {
  KeyboardEvent,
  memo,
  ReactElement,
  ReactNode,
  useCallback,
  useLayoutEffect,
  useMemo,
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

function SegmentedControlImpl<T extends string = string>({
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
  const optionRefs = useRef(new Map<string, HTMLButtonElement | null>());
  const isControlled = value !== undefined;
  const selectedValue = isControlled ? value : internalValue;

  const enabledIndexes = useMemo(() => getEnabledIndexes(options), [options]);

  // Latest-state ref so keyboard/click handlers stay identity-stable.
  const latestRef = useRef({
    options,
    disabled,
    isControlled,
    onChange,
    selectedValue,
  });
  useLayoutEffect(() => {
    latestRef.current = {
      options,
      disabled,
      isControlled,
      onChange,
      selectedValue,
    };
  });

  const select = useCallback((option: SegmentedControlOption<T>) => {
    const {
      disabled: isDisabled,
      isControlled: controlled,
      onChange: notify,
    } = latestRef.current;

    if (isDisabled || option.disabled) {
      return;
    }

    if (!controlled) {
      setInternalValue(option.value);
    }

    notify?.(option.value);
  }, []);

  const focusOption = useCallback((optionValue: T) => {
    optionRefs.current.get(optionValue)?.focus();
  }, []);

  const moveTo = useCallback(
    (direction: 1 | -1) => {
      const enabled = getEnabledIndexes(latestRef.current.options);

      if (enabled.length === 0) {
        return;
      }

      // Resolve movement from the focused option when possible (it can
      // differ from the selected one when the selected option is
      // disabled); fall back to the selected index otherwise.
      const focusedValue = (document.activeElement as HTMLElement | null)
        ?.dataset?.value;
      let currentIndex = latestRef.current.options.findIndex(
        (option) => option.value === latestRef.current.selectedValue,
      );
      if (focusedValue !== undefined) {
        const focusedIndex = latestRef.current.options.findIndex(
          (option) => option.value === focusedValue,
        );
        if (focusedIndex >= 0) {
          currentIndex = focusedIndex;
        }
      }

      const positionInEnabled = enabled.indexOf(currentIndex);
      const nextPosition =
        (positionInEnabled + direction + enabled.length) % enabled.length;
      const nextOption = latestRef.current.options[enabled[nextPosition]];

      select(nextOption);
      focusOption(nextOption.value);
    },
    [focusOption, select],
  );

  const moveToEdge = useCallback(
    (edge: "first" | "last") => {
      const enabled = getEnabledIndexes(latestRef.current.options);

      if (enabled.length === 0) {
        return;
      }

      const nextOption =
        latestRef.current.options[
          edge === "first" ? enabled[0] : enabled[enabled.length - 1]
        ];

      select(nextOption);
      focusOption(nextOption.value);
    },
    [focusOption, select],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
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
    },
    [moveTo, moveToEdge],
  );

  if (options.length === 0) {
    return (
      <Root
        ref={rootRef}
        role="radiogroup"
        aria-label={ariaLabel}
        className={className}
        $fullWidth={fullWidth}
        $disabled={disabled}
      />
    );
  }

  // Roving tabindex: the checked option is tabbable; when nothing valid
  // is selected (no value, unknown value, or the selected option is
  // disabled), the first enabled option is instead. Checked-but-disabled
  // stays checked without a tab stop.
  const selectedIndex = options.findIndex(
    (option) => option.value === selectedValue,
  );
  const tabbableIndex = disabled
    ? -1
    : selectedIndex >= 0 && !options[selectedIndex].disabled
      ? selectedIndex
      : enabledIndexes[0];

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

        return (
          <Segment
            key={option.value}
            type="button"
            role="radio"
            data-value={option.value}
            ref={(element) => {
              if (element) {
                optionRefs.current.set(option.value, element);
              } else {
                optionRefs.current.delete(option.value);
              }
            }}
            aria-checked={checked}
            aria-disabled={isDisabled || undefined}
            disabled={isDisabled}
            tabIndex={index === tabbableIndex ? 0 : -1}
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

export const SegmentedControl = memo(SegmentedControlImpl);

SegmentedControl.displayName = "SegmentedControl";
