import { MenuOption } from "components/menu-core/menu-option";
import { SelectLabel } from "components/menu-core/option-primitives";
import { Padding } from "foundation/spacing";
import { JSX, memo } from "react";
import { styled } from "styled-components";

import { IOption, SelectLabelComponent } from "../types";

export type OptionComponentProps<T> = {
  option: IOption<T>;
  active?: boolean;
  selected?: boolean;
  height?: number;
  id?: string;
  className?: string;
  labelComponent?: SelectLabelComponent<T>;
  onSelect: (value: T, option: IOption<T>) => void;
};

const ValueLabel = styled(SelectLabel)`
  padding-inline-start: ${Padding.xs};
`;

const OptionComponentImpl = <T,>({
  active,
  selected,
  labelComponent = ValueLabel,
  option,
  height,
  id,
  onSelect,
  className,
}: OptionComponentProps<T>) => {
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
      onSelect={onSelect}
    />
  );
};

export const OptionComponent = memo(OptionComponentImpl) as <T>(
  props: OptionComponentProps<T>,
) => JSX.Element;
