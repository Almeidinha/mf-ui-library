import {
  defaultTo,
  forwardRef,
  is,
  isDefined,
  isNil,
  PropsWithChildren,
  safeArray,
} from "@helpers";
import { useMergedRefs, useOnClickOutside } from "hooks";
import useDebounce from "hooks/useDebounce";
import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { styled } from "styled-components";

import { Menu } from "./components/menu";
import Value from "./components/value";
import { IOption, ISelectProps } from "./types";
import { defaultGetOptionKey, keys } from "./utils";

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

/**
 *
 * TODO: IMPLEMENT LOADING STATE
 */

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
  const [open, setOpen] = useState<boolean>(false);
  const [selectedIndex, setSelectedIndex] = useState<number | undefined>(
    undefined,
  );
  const [search, setSearch] = useState<string | undefined>(undefined);
  const [focused, setFocused] = useState<boolean>(false);
  const debouncedSearch = useDebounce(defaultTo(search, ""), searchDebounce);
  const lastEmittedSearchRef = useRef<string | undefined>(undefined);
  const isMulti = is(multi);
  const isSearchable = is(searchable);
  const hasSearch = isDefined(search) && search !== "";

  const uid = useId();
  const listboxId = `${uid}-listbox`;
  const activeOptionId =
    selectedIndex === undefined
      ? undefined
      : `${listboxId}-option-${selectedIndex}`;

  const value = isMulti ? defaultTo(selectValue, []) : selectValue;

  const labelId =
    isDefined(label) && label !== ""
      ? id
        ? `${id}-label`
        : `label-${label.replace(/\s+/g, "-").toLowerCase()}`
      : undefined;

  const baseOptions = useMemo((): IOption<T>[] => {
    const base = defaultTo(options, []);
    if (!isSearchable || !hasSearch) {
      return base;
    }

    return safeArray(base).filter((option) => filterResults(search, option));
  }, [options, isSearchable, hasSearch, search, filterResults]);

  const openMenu = useCallback(() => {
    setOpen(true);

    const singleValue = !Array.isArray(value) ? value : undefined;

    setSelectedIndex(
      singleValue === undefined
        ? undefined
        : baseOptions.findIndex(
            (o) => getOptionKey(o.value) === getOptionKey(singleValue),
          ),
    );

    onOpen?.();
  }, [value, baseOptions, getOptionKey, onOpen]);

  const closeMenu = useCallback(() => {
    setOpen(false);
    setFocused(false);
    setSearch(undefined);
    setSelectedIndex(undefined);
    onClose?.();
  }, [onClose]);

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

  const onOptionSelect = useCallback(
    (nextValue: T | undefined | T[], option?: IOption<T>) => {
      const callOnChangeSingle = (v: T | undefined, opt?: IOption<T>) => {
        if (multi === true) {
          return;
        }
        onChange?.(v, opt);
      };

      const callOnChangeMulti = (v: T[], opt?: IOption<T>) => {
        if (multi !== true) {
          return;
        }
        onChange?.(v, opt);
      };

      if (isMulti) {
        callOnChangeMulti(nextValue as T[], option);
        return;
      }

      const single = Array.isArray(nextValue) ? undefined : nextValue;
      callOnChangeSingle(single, option);

      closeMenu();
    },
    [isMulti, closeMenu, onChange, multi],
  );

  const toggleMenu = useCallback((): void => {
    if (!open) {
      openMenu();
    } else {
      closeMenu();
    }
  }, [closeMenu, open, openMenu]);

  const getNewSelectedIndex = useCallback(
    (key: string): number | undefined => {
      if (baseOptions.length === 0) {
        return undefined;
      }
      if (isNil(selectedIndex)) {
        return 0;
      }

      let next = selectedIndex;

      if (key === keys.ARROW_UP) {
        next = next - 1;
        if (next < 0) {
          next = baseOptions.length - 1;
        }
      }

      if (key === keys.ARROW_DOWN) {
        next = next === baseOptions.length - 1 ? 0 : next + 1;
      }

      return next;
    },
    [baseOptions.length, selectedIndex],
  );

  function onKeyDown(e: React.KeyboardEvent): void {
    const { key } = e;

    switch (key) {
      case keys.TAB:
        if (open) {
          closeMenu();
        }
        break;

      case keys.ARROW_UP:
      case keys.ARROW_DOWN:
        e.preventDefault();

        if (open) {
          setSelectedIndex(getNewSelectedIndex(key));
        } else {
          openMenu();
        }
        break;

      case keys.HOME:
        e.preventDefault();

        if (open) {
          setSelectedIndex(0);
        } else {
          openMenu();
        }
        break;

      case keys.END:
        e.preventDefault();

        if (open) {
          setSelectedIndex(baseOptions.length - 1);
        } else {
          openMenu();
        }
        break;

      case keys.ENTER: {
        // Prevent a surrounding form from submitting while the select is focused.
        e.preventDefault();

        if (!open) {
          openMenu();
          return;
        }

        if (selectedIndex === undefined) {
          return;
        }
        const option = baseOptions[selectedIndex];
        if (!isDefined(option)) {
          return;
        }

        const newValue = option.value;

        if (Array.isArray(value) && is(multi)) {
          const k = getOptionKey(newValue);
          const exists = value.some((v) => getOptionKey(v) === k);
          const next = exists
            ? value.filter((v) => getOptionKey(v) !== k)
            : [...value, newValue];
          onOptionSelect(next, option);
        } else {
          onOptionSelect(newValue, option);
        }
        break;
      }

      case keys.ESC:
        if (open) {
          closeMenu();
        }
        break;
    }
  }

  function onClear() {
    setFocused(false);
    setSearch(undefined);
    setSelectedIndex(undefined);
    onOptionSelect(isMulti ? [] : undefined);
  }

  function handleOnSearch(searchValue: string): void {
    setSearch(searchValue);
    setOpen(true);
    setSelectedIndex(0);
  }

  useEffect(() => {
    if (!isDefined(search)) {
      lastEmittedSearchRef.current = undefined;
      return;
    }

    if (lastEmittedSearchRef.current === debouncedSearch) {
      return;
    }

    lastEmittedSearchRef.current = debouncedSearch;
    onInputChange?.(debouncedSearch);

    if (isSearchable) {
      onSearch?.(debouncedSearch);
    }
  }, [debouncedSearch, isSearchable, onInputChange, onSearch, search]);

  function onSearchFocus() {
    setFocused(true);
  }

  function onSearchBlur() {
    setFocused(false);
  }

  function onOptionRemove(removedValue: T): void {
    //TODO check is need to chec for array
    if (Array.isArray(value) && isMulti) {
      const removedKey = getOptionKey(removedValue);
      const next = value.filter((v) => getOptionKey(v) !== removedKey);
      onOptionSelect(next);
    }
  }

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
