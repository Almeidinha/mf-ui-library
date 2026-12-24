import { IconMinor } from "components/icon";
import { DirectionalIcon } from "components/shared-styled-components";
import { Label } from "components/typography";
import { Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { is, isNilOrEmpty } from "helpers/safe-navigation";
import { CSSProperties, ReactNode, Ref, useCallback } from "react";
import { styled } from "styled-components";

import { CheckIcon, OptionItem } from "./option-primitives";
import { getOptionState } from "./option-state";
import { MenuLabelComponent, MenuOptionData } from "./types";

const ValueLabel = styled(Label)`
  padding-inline-start: ${Padding.xs};
`;

const ParentLabel = styled.div`
  ${TypographyStyles.Label};
  text-align: start;
  width: 100%;
  font-weight: 700;
`;

export type MenuOptionProps<T, O extends MenuOptionData<T>> = {
  option: O;
  active?: boolean;
  selected?: boolean;
  height?: number;
  id?: string;
  className?: string;
  /** Ref to the rendered row, e.g. to anchor a submenu. */
  rowRef?: Ref<HTMLDivElement>;
  labelComponent?: MenuLabelComponent<T>;
  labelStyle?: CSSProperties;
  /** Shows a check mark on the active option. */
  withCheck?: boolean;
  /** Shows a chevron on options that have children. */
  withExpandIcon?: boolean;
  /** Extra content rendered after the label. */
  trailing?: ReactNode;
  /** Replaces the default label rendering. */
  renderContent?: (option: O, active: boolean) => ReactNode;
  /** ARIA role of the row. Defaults to `option`. */
  role?: "option" | "menuitem";
  tabIndex?: number;
  /** Overrides aria-selected for listboxes where highlight differs from selection. */
  ariaSelected?: boolean;
  onHover?: () => void;
  onSelect: (value: T, option: O) => void;
  onExpand?: (option: O) => void;
  onReturn?: () => void;
};

/**
 * One menu/listbox row: state, ARIA, click behavior and the shared label.
 * Select, Menu and SimpleMenu compose this instead of re-implementing it.
 */
export function MenuOption<T, O extends MenuOptionData<T>>({
  option,
  active,
  selected,
  height,
  id,
  className,
  rowRef,
  labelComponent,
  labelStyle,
  withCheck = false,
  withExpandIcon = false,
  trailing,
  renderContent,
  role = "option",
  tabIndex,
  ariaSelected,
  onHover,
  onSelect,
  onExpand,
  onReturn,
}: MenuOptionProps<T, O>) {
  const hasChildren = !isNilOrEmpty(option.options as unknown[] | undefined);
  const isParent = is(option.isParent);
  const LabelComponent = labelComponent ?? ValueLabel;

  const onClick = useCallback(() => {
    if (isParent) {
      onReturn?.();
      return;
    }

    if (hasChildren) {
      onExpand?.(option);
      return;
    }

    onSelect(option.value, option);
  }, [hasChildren, isParent, onExpand, onReturn, onSelect, option]);

  const composedClassName = [
    "option",
    className,
    is(selected) ? "selected" : "",
    is(active) ? "active" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <OptionItem
      ref={rowRef}
      className={composedClassName}
      data-role="option"
      id={id}
      role={role}
      tabIndex={tabIndex}
      aria-selected={
        role === "option" ? (ariaSelected ?? is(active)) : undefined
      }
      aria-disabled={option.disabled || undefined}
      align="center"
      $state={getOptionState(active, selected)}
      $disabled={is(option.disabled)}
      height={height}
      onMouseEnter={onHover}
      onClick={onClick}
    >
      {isParent ? (
        <>
          <DirectionalIcon>
            <IconMinor.ChevronLeftSolid />
          </DirectionalIcon>
          <ParentLabel>{option.label}</ParentLabel>
        </>
      ) : (
        <>
          {renderContent ? (
            renderContent(option, is(active))
          ) : (
            <LabelComponent
              type="option"
              active={is(active)}
              style={labelStyle}
              {...option}
            >
              {option.label}
            </LabelComponent>
          )}
          {withCheck && is(active) ? <CheckIcon /> : null}
          {withExpandIcon && hasChildren ? (
            <DirectionalIcon>
              <IconMinor.ChevronRightSolid />
            </DirectionalIcon>
          ) : null}
          {trailing}
        </>
      )}
    </OptionItem>
  );
}
