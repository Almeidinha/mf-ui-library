import { isDefined } from "@helpers";
import useDebounce from "hooks/useDebounce";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { IOption } from "./types";
import {
  defaultGetOptionKey,
  getEdgeEnabledIndex,
  getNextEnabledIndex,
  keys,
} from "./utils";

export interface UseSelectStateOptions<T> {
  options?: IOption<T>[];
  value: T | T[] | undefined;
  isMulti: boolean;
  isSearchable: boolean;
  getOptionKey?: (value: T) => string;
  onChange?:
    | ((this: void, value: T | undefined, option?: IOption<T>) => void)
    | ((this: void, value: T[], option?: IOption<T>) => void);
  onOpen?: () => void;
  onClose?: () => void;
  onSearch?: (value: string) => void;
  onInputChange?: (value: string) => void;
  searchDebounce?: number;
  filterBehavior: (search: string, option: IOption<T>) => boolean;
}

/**
 * State machine for Select: open/close, highlighted index, search text
 * (raw + debounced), focus flag, option filtering, and the keyboard
 * handler. Rendering (value display, menu) stays in the components.
 */
export function useSelectState<T>({
  options,
  value,
  isMulti,
  isSearchable,
  getOptionKey = defaultGetOptionKey,
  onChange,
  onOpen,
  onClose,
  onSearch,
  onInputChange,
  searchDebounce = 250,
  filterBehavior,
}: UseSelectStateOptions<T>) {
  const [open, setOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | undefined>(
    undefined,
  );
  const [search, setSearch] = useState<string | undefined>(undefined);
  const [focused, setFocused] = useState(false);

  const debouncedSearch = useDebounce(search ?? "", searchDebounce);
  const lastEmittedSearchRef = useRef<string | undefined>(undefined);

  // Filter on the debounced search so typing doesn't re-filter per
  // keystroke, and the list agrees with the debounced callbacks.
  const hasActiveFilter = isSearchable && debouncedSearch !== "";
  const baseOptions = useMemo((): IOption<T>[] => {
    const base = options ?? [];
    if (!hasActiveFilter) {
      return base;
    }
    return base.filter((option) => filterBehavior(debouncedSearch, option));
  }, [options, hasActiveFilter, debouncedSearch, filterBehavior]);

  // Latest-state ref: handlers stay identity-stable while always
  // operating on current props/state.
  const latestRef = useRef({
    value,
    baseOptions,
    selectedIndex,
    isMulti,
    getOptionKey,
    onChange,
    onOpen,
    onClose,
  });
  useLayoutEffect(() => {
    latestRef.current = {
      value,
      baseOptions,
      selectedIndex,
      isMulti,
      getOptionKey,
      onChange,
      onOpen,
      onClose,
    };
  });

  const openMenu = useCallback(() => {
    setOpen(true);

    const {
      value: currentValue,
      baseOptions: currentOptions,
      getOptionKey: keyOf,
      onOpen: notifyOpen,
    } = latestRef.current;
    const singleValue = !Array.isArray(currentValue) ? currentValue : undefined;

    if (singleValue === undefined) {
      setSelectedIndex(undefined);
    } else {
      const found = currentOptions.findIndex(
        (o) => keyOf(o.value) === keyOf(singleValue),
      );
      // Never seed the highlight on a disabled option.
      setSelectedIndex(
        found >= 0 && !currentOptions[found].disabled ? found : undefined,
      );
    }

    notifyOpen?.();
  }, []);

  const closeMenu = useCallback(() => {
    setOpen(false);
    setFocused(false);
    setSearch(undefined);
    setSelectedIndex(undefined);
    latestRef.current.onClose?.();
  }, []);

  const notifyChange = useCallback(
    (nextValue: T | undefined | T[], option?: IOption<T>) => {
      const { isMulti: multiMode, onChange: notify } = latestRef.current;

      if (!notify) {
        return;
      }

      if (multiMode) {
        (notify as (v: T[], opt?: IOption<T>) => void)(
          nextValue as T[],
          option,
        );
        return;
      }

      (notify as (v: T | undefined, opt?: IOption<T>) => void)(
        Array.isArray(nextValue) ? undefined : nextValue,
        option,
      );
    },
    [],
  );

  const onOptionSelect = useCallback(
    (nextValue: T | undefined | T[], option?: IOption<T>) => {
      // Disabled options are never committable (mouse or keyboard).
      if (option?.disabled) {
        return;
      }

      notifyChange(nextValue, option);

      if (!latestRef.current.isMulti) {
        closeMenu();
      }
    },
    [closeMenu, notifyChange],
  );

  const toggleMenu = useCallback(() => {
    if (open) {
      closeMenu();
    } else {
      openMenu();
    }
  }, [closeMenu, open, openMenu]);

  const getNewSelectedIndex = useCallback((key: string): number | undefined => {
    const { baseOptions: currentOptions, selectedIndex: currentIndex } =
      latestRef.current;

    if (key === keys.ARROW_UP) {
      return getNextEnabledIndex(currentOptions, currentIndex, -1);
    }
    if (key === keys.ARROW_DOWN) {
      return getNextEnabledIndex(currentOptions, currentIndex, 1);
    }
    return currentIndex;
  }, []);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent): void => {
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
            setSelectedIndex(
              getEdgeEnabledIndex(latestRef.current.baseOptions, "first"),
            );
          } else {
            openMenu();
          }
          break;

        case keys.END:
          e.preventDefault();
          if (open) {
            setSelectedIndex(
              getEdgeEnabledIndex(latestRef.current.baseOptions, "last"),
            );
          } else {
            openMenu();
          }
          break;

        case keys.ENTER: {
          // Prevent a surrounding form from submitting while focused.
          e.preventDefault();

          if (!open) {
            openMenu();
            return;
          }

          const {
            baseOptions: currentOptions,
            selectedIndex: currentIndex,
            value: currentValue,
            isMulti: multiMode,
            getOptionKey: keyOf,
          } = latestRef.current;

          if (currentIndex === undefined) {
            return;
          }
          const option = currentOptions[currentIndex];
          if (!isDefined(option) || option.disabled) {
            return;
          }

          if (Array.isArray(currentValue) && multiMode) {
            const k = keyOf(option.value);
            const exists = currentValue.some((v) => keyOf(v) === k);
            const next = exists
              ? currentValue.filter((v) => keyOf(v) !== k)
              : [...currentValue, option.value];
            onOptionSelect(next, option);
          } else {
            onOptionSelect(option.value, option);
          }
          break;
        }

        case keys.ESC:
          if (open) {
            closeMenu();
          }
          break;
      }
    },
    [closeMenu, getNewSelectedIndex, onOptionSelect, open, openMenu],
  );

  const onClear = useCallback(() => {
    setFocused(false);
    setSearch(undefined);
    setSelectedIndex(undefined);
    onOptionSelect(latestRef.current.isMulti ? [] : undefined);
  }, [onOptionSelect]);

  const handleOnSearch = useCallback((searchValue: string): void => {
    setSearch(searchValue);
    setOpen(true);
    // Highlight the first enabled match (never a disabled option).
    setSelectedIndex(
      getEdgeEnabledIndex(latestRef.current.baseOptions, "first"),
    );
  }, []);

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

  const onSearchFocus = useCallback(() => {
    setFocused(true);
  }, []);

  const onSearchBlur = useCallback(() => {
    setFocused(false);
  }, []);

  const onOptionRemove = useCallback(
    (removedValue: T): void => {
      const {
        value: currentValue,
        isMulti: multiMode,
        getOptionKey: keyOf,
        baseOptions: currentOptions,
      } = latestRef.current;

      if (!Array.isArray(currentValue) || !multiMode) {
        return;
      }

      // Disabled options can't be removed either.
      const removedKey = keyOf(removedValue);
      const removedOption = currentOptions.find(
        (option) => keyOf(option.value) === removedKey,
      );
      if (removedOption?.disabled) {
        return;
      }

      const next = currentValue.filter((v) => keyOf(v) !== removedKey);
      onOptionSelect(next);
    },
    [onOptionSelect],
  );

  return {
    open,
    selectedIndex,
    search,
    focused,
    debouncedSearch,
    baseOptions,
    openMenu,
    closeMenu,
    toggleMenu,
    onOptionSelect,
    onKeyDown,
    onClear,
    handleOnSearch,
    onSearchFocus,
    onSearchBlur,
    onOptionRemove,
    setSelectedIndex,
  };
}
