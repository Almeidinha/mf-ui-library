import { MenuOption } from "components/menu-core/menu-option";
import { SelectLabel } from "components/menu-core/option-primitives";
import { Padding } from "foundation/spacing";
import { JSX, memo } from "react";
import { styled } from "styled-components";

import { IOption, SelectLabelComponent } from "../types";

type OptionMultiLevelComponentProps<T> = {
  option: IOption<T>;
  active?: boolean;
  selected?: boolean;
  height?: number;
  id?: string;
  className?: string;
  labelComponent?: SelectLabelComponent<T>;
  onSelect: (value: T, option: IOption<T>) => void;
  onExpand?: (option: IOption<T>) => void;
  onReturn?: () => void;
};

const ValueLabel = styled(SelectLabel)`
  padding-inline-start: ${Padding.xs};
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
  return (
    <MenuOption
      option={option}
      active={active}
      selected={selected}
      height={height}
      id={id}
      className={className}
      labelComponent={labelComponent}
      withCheck
      withExpandIcon
      onSelect={onSelect}
      onExpand={onExpand}
      onReturn={onReturn}
    />
  );
};

export const OptionMultiLevelComponent = memo(OptionMultiLevelComponentImp) as <
  T,
>(
  props: OptionMultiLevelComponentProps<T>,
) => JSX.Element;
