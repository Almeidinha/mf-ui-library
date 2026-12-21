import { IconMinor } from "components/icon";
import { Label } from "components/typography";
import { Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { If } from "helpers/nothing";
import { is, isNilOrEmpty } from "helpers/safe-navigation";
import { JSX, memo, useCallback } from "react";
import { styled } from "styled-components";

import { IOption, SelectLabelComponent } from "../types";
import { getOptionState } from "../utils";
import { CheckIcon, OptionItem } from "./helpers";

type OptionMultiLevelComponentProps<T> = {
  option: IOption<T>;
  active?: boolean;
  selected?: boolean;
  height?: number;
  id?: string;
  search?: string;
  className?: string;
  labelComponent?: SelectLabelComponent<T>;
  onSelect: (value: T, option: IOption<T>) => void;
  onExpand?: (option: IOption<T>) => void;
  onReturn?: () => void;
  multi?: boolean;
};

const ParentLabel = styled.div`
  ${TypographyStyles.Label};
  text-align: left;
  width: 100%;
  font-weight: 700;
`;

const ValueLabel = styled(Label)`
  padding-left: ${Padding.xs};
`;

const OptionMultiLevelComponentImp = <T,>({
  active,
  selected,
  labelComponent = ValueLabel,
  option,
  height,
  id,
  onSelect,
  onExpand,
  onReturn,
  className,
}: OptionMultiLevelComponentProps<T>) => {
  const SelectLabel: SelectLabelComponent<T> = labelComponent;

  const onClick = useCallback(() => {
    if (is(option.isParent)) {
      onReturn?.();
    } else if (!isNilOrEmpty(option?.options)) {
      onExpand?.(option);
    } else {
      onSelect(option.value, option);
    }
  }, [option, onReturn, onExpand, onSelect]);

  const composeClassName = [
    "option",
    className,
    is(selected) ? "selected" : "",
    is(active) ? "active" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <OptionItem
      className={composeClassName}
      data-role="option"
      id={id}
      role="option"
      aria-selected={is(active)}
      aria-disabled={option.disabled || undefined}
      align="center"
      $state={getOptionState(active, selected)}
      height={height}
      onClick={onClick}
    >
      <If is={is(option.isParent)}>
        <IconMinor.ChevronLeftSolid />
        <ParentLabel>{option.label}</ParentLabel>
      </If>

      <If is={!is(option.isParent)}>
        <SelectLabel type="option" active={is(active)} {...option}>
          {option.label}
        </SelectLabel>

        {is(active) && <CheckIcon />}
        {!isNilOrEmpty(option?.options) && <IconMinor.ChevronRightSolid />}
      </If>
    </OptionItem>
  );
};

export const OptionMultiLevelComponent = memo(OptionMultiLevelComponentImp) as <
  T,
>(
  props: OptionMultiLevelComponentProps<T>,
) => JSX.Element;
