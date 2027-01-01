import {
  defaultTo,
  forwardRef,
  is,
  isDefined,
  PropsWithChildren,
} from "@helpers";
import { useMergedRefs, useOnClickOutside } from "hooks";
import React, { useId } from "react";
import { styled } from "styled-components";

import { Menu } from "./components/menu";
import Value from "./components/value";
import { IOption, ISelectProps } from "./types";
import { useSelectState } from "./use-select-state";
import { defaultGetOptionKey } from "./utils";

const Container = styled.div<{ disabled?: boolean }>`
  position: relative;
  cursor: default;
  width: 100%;
  box-sizing: border-box;
  pointer-events: ${({ disabled }) => (is(disabled) ? "none" : "auto")};
  opacity: ${({ disabled }) => (is(disabled) ? 0.75 : 1)};
  user-select: none;
`;

// Keep this outside the component: an inline default would be recreated on
// every render and invalidate the memoized option list below.
const defaultFilterOption = (
  searchValue: string,
  option: IOption<unknown>,
): boolean => option.label.toLowerCase().includes(searchValue.toLowerCase());

const SelectImpl = <T,>(
  {
    className,
    id,
    options,
    style,
    clearable,
    placeholder,
    value: selectValue,
    disabled,
    invalid,
    errorText,
    errors,
    labelComponent,
    menuComponent,
    multi,
    emptyText,
    rowHeight,
    menuHeight,
    menuTitle,
    menuPosition,
    label,
    maxLength,
    labelPosition,
    customIcon,
    multiLevel,
    loading,
    ariaLabel,
    searchable,
    searchDebounce = 250,
    iconPosition,
    ariaLabelledBy,
    ariaDescribedBy,
    disablePortal,
    portalContainer,
    portalPlacement,
    portalOffset,
    viewportPadding,
    matchAnchorWidth,
    getOptionKey = defaultGetOptionKey,
    onOpen,
    onClose,
    onChange,
    onSearch,
    onInputChange,
    filterBehavior: filterResults = defaultFilterOption,
  }: ISelectProps<T>,
  selectRef: React.ForwardedRef<HTMLDivElement>,
) => {
  const isMulti = is(multi);
  const isSearchable = is(searchable);
  const value = isMulti ? defaultTo(selectValue, []) : selectValue;

  const {
    open,
    selectedIndex,
    search,
    focused,
    baseOptions,
    closeMenu,
    toggleMenu,
    onOptionSelect,
    onKeyDown,
    onClear,
    handleOnSearch,
    onSearchFocus,
    onSearchBlur,
    onOptionRemove,
  } = useSelectState<T>({
    options,
    value,
    isMulti,
    isSearchable,
    getOptionKey,
    onChange,
    onOpen,
    onClose,
    onSearch,
    onInputChange,
    searchDebounce,
    filterBehavior: filterResults,
  });

  const uid = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const listboxId = `${uid}-listbox`;
  const activeOptionId =
    selectedIndex === undefined
      ? undefined
      : `${listboxId}-option-${selectedIndex}`;

  // Per-instance id (never derived from label text, which collides
  // across selects sharing a label).
  const labelId =
    isDefined(label) && label !== ""
      ? id
        ? `${id}-label`
        : `${uid}-label`
      : undefined;

  const anchorRef = React.useRef<HTMLDivElement | null>(null);

  const clickAwayRef = useOnClickOutside((event: Event) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest?.(".select-menu")) {
      return;
    }
    closeMenu();
  });

  const mergedRef = useMergedRefs<HTMLDivElement>(
    selectRef,
    clickAwayRef,
    anchorRef,
  );

  const classNames = [
    "select",
    className,
    open && "open",
    is(invalid) && "has-error",
  ].filter(Boolean);

  return (
    <Container
      id={id}
      style={style}
      disabled={disabled}
      ref={mergedRef}
      className={classNames.join(" ")}
      onKeyDown={onKeyDown}
    >
      <Value
        clearable={clearable}
        searchable={isSearchable}
        iconPosition={iconPosition}
        open={open}
        disabled={disabled}
        multi={isMulti}
        focused={focused}
        loading={loading}
        options={options}
        placeholder={placeholder}
        invalid={invalid}
        errorText={errorText}
        errors={errors}
        value={value}
        search={search}
        label={label}
        labelPosition={labelPosition}
        labelComponent={labelComponent}
        onClear={onClear}
        onClick={toggleMenu}
        onSearch={handleOnSearch}
        onSearchFocus={onSearchFocus}
        onSearchBlur={onSearchBlur}
        onOptionRemove={onOptionRemove}
        maxLength={maxLength}
        customIcon={customIcon}
        multiLevel={multiLevel}
        labelId={labelId}
        listboxId={listboxId}
        activeOptionId={activeOptionId}
        ariaLabel={ariaLabel}
        ariaLabelledBy={ariaLabelledBy}
        ariaDescribedBy={ariaDescribedBy}
      />
      <Menu
        open={open}
        options={baseOptions}
        value={value}
        multi={isMulti}
        invalid={invalid}
        search={search}
        label={label}
        labelPosition={labelPosition}
        selectedIndex={selectedIndex}
        labelComponent={labelComponent}
        menuComponent={menuComponent}
        emptyText={emptyText}
        rowHeight={rowHeight}
        menuTitle={menuTitle}
        menuHeight={menuHeight}
        menuPosition={menuPosition}
        onSelect={onOptionSelect}
        multiLevel={multiLevel}
        getOptionKey={getOptionKey}
        anchorRef={anchorRef}
        disablePortal={disablePortal}
        portalContainer={portalContainer}
        portalPlacement={portalPlacement}
        portalOffset={portalOffset}
        viewportPadding={viewportPadding}
        matchAnchorWidth={matchAnchorWidth}
        listboxId={listboxId}
      />
    </Container>
  );
};

export const Select = forwardRef(SelectImpl) as <T>(
  props: PropsWithChildren<ISelectProps<T>> & {
    ref?: React.ForwardedRef<HTMLDivElement>;
  },
) => ReturnType<typeof SelectImpl>;
