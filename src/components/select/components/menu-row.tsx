import { JSX } from "react";

import { IMenuRowProps } from "../types";
import { OptionComponent } from "./option";
import { OptionMultiLevelComponent } from "./option-multiLevel";

// TODO: we may remove these two functions and use the components directly in the Menu component,
// but for now we will keep them for better readability and separation of concerns.

const MenuRowInner = <T,>({
  index,
  style,
  data,
}: IMenuRowProps<T>) => {
  const {
    activeKeys,
    labelComponent,
    options,
    onSelect,
    rowHeight,
    selectedIndex,
  } = data;

  const option = options[index];

  return (
    <div style={style}>
      <OptionComponent<T>
        option={option}
        id={data.listboxId ? `${data.listboxId}-option-${index}` : undefined}
        labelComponent={labelComponent}
        height={rowHeight}
        active={activeKeys.has(data.getOptionKey(option.value))}
        selected={selectedIndex === index}
        //search={search}
        onSelect={onSelect}
      />
    </div>
  );
};

export const MenuRow = MenuRowInner as <T>(
  props: IMenuRowProps<T>,
) => JSX.Element;


const MenuRowWithMultiLevelsInner = <T,>({
  index,
  style,
  data,
}: IMenuRowProps<T>) => {
  const {
    activeKeys,
    options,
    labelComponent,
    selectedIndex,
    rowHeight,
    search,
    onSelect,
    onExpand,
    onReturn,
  } = data;

  const option = options[index];

  return (
    <div style={style}>
      <OptionMultiLevelComponent<T>
        option={option}
        id={data.listboxId ? `${data.listboxId}-option-${index}` : undefined}
        labelComponent={labelComponent}
        height={rowHeight}
        active={activeKeys.has(data.getOptionKey(option.value))}
        selected={selectedIndex === index}
        search={search}
        onSelect={onSelect}
        onExpand={onExpand}
        onReturn={onReturn}
      />
    </div>
  );
};

export const MenuRowWithMultiLevels = MenuRowWithMultiLevelsInner as <T>(
  props: IMenuRowProps<T>,
) => JSX.Element;
