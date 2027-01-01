import { IconMinor } from "components/icon";
import { InputField } from "components/input-field";
import { MenuOption } from "components/menu-core/menu-option";
import { AnchoredLayer } from "components/overlay/anchored-layer";
import { Spinner } from "components/spinner";
import { Borders, Icons, Surface, TextColors } from "foundation/colors";
import { Motion } from "foundation/motion";
import { Radii } from "foundation/radii";
import { shadowMd } from "foundation/shadows";
import { Padding } from "foundation/spacing";
import { ZIndex } from "foundation/z-index";
import { safeArray } from "helpers/safe-navigation";
import { useControllableState } from "hooks/useControllableState";
import { useMergedRefs } from "hooks/useMergedRefs";
import { useOnClickOutside } from "hooks/useOnClickOutside";
import {
  KeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactElement,
  ReactNode,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { keyframes, styled } from "styled-components";

export type ComboboxOption<T> = {
  value: T;
  label: string;
  disabled?: boolean;
  [key: string]: unknown;
};

export type ComboboxProps<T> = {
  options?: ComboboxOption<T>[];
  value?: T | null;
  defaultValue?: T | null;
  onChange?: (value: T | null, option?: ComboboxOption<T>) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called as the user types, e.g. for server-side search. */
  onInputChange?: (query: string) => void;
  /** Custom local filter. Ignored when `shouldFilter` is false. */
  filter?: (option: ComboboxOption<T>, query: string) => boolean;
  /** Set to false when the options are already filtered (async search). */
  shouldFilter?: boolean;
  /** Stable key for object values. Defaults to String(value). */
  getOptionKey?: (value: T) => string;
  placeholder?: string;
  emptyText?: string;
  loading?: boolean;
  loadingText?: string;
  label?: string;
  disabled?: boolean;
  invalid?: boolean;
  /** Validation message rendered below the input. Implies `invalid`. */
  errorText?: string;
  clearable?: boolean;
  id?: string;
  className?: string;
  menuMaxHeight?: number;
  /**
   * When false (default), the menu is portaled and follows/flips via CSS
   * anchor positioning. Set true to render the menu inline.
   */
  disablePortal?: boolean;
  "aria-label"?: string;
  renderOption?: (option: ComboboxOption<T>) => ReactNode;
};

const Root = styled.div`
  position: relative;
  width: 100%;
`;

// Enter-only: the panel mounts on open in both inline and portal modes, so
// animating the panel itself keeps both paths working without exit state.
// Distance/duration/easing match Select's Slide (8px / 180ms / ease-in-out)
// so both menus open with the same glide; the emphasized curve at 120ms
// over 4px covered a third of its travel in the first frame and read as a
// snap, and the ease-out standard curve still front-loaded ~60% of the
// travel into the first quarter.
const menuIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

// When the portaled menu flips above the anchor, it should rise from
// below (closer to the anchor) instead of sliding down past its place.
const menuInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const MenuPanel = styled.div<{
  $inline: boolean;
  $maxHeight: number;
  $above?: boolean;
}>`
  box-sizing: border-box;
  padding: ${Padding.xxs};
  background: ${Surface.Default.Default};
  border: 1px solid ${Borders.Default.Muted};
  border-radius: ${Radii.md};
  box-shadow: ${shadowMd};
  max-height: ${({ $maxHeight }) => $maxHeight}px;
  overflow-y: auto;
  z-index: ${ZIndex.menu};
  transform-origin: top;
  /* The panel only exists while open, so priming the compositor layer for
     the enter animation is cheap (Select's Slide does the same). */
  will-change: transform, opacity;
  animation: ${({ $above }) => ($above ? menuInUp : menuIn)}
    ${Motion.duration.base} ${Motion.easing.easeInOut};

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }

  ${({ $inline }) =>
    $inline
      ? `
        position: absolute;
        top: calc(100% + 4px);
        inset-inline-start: 0;
        width: 100%;
      `
      : `
        position: relative;
        width: 100%;
      `}
`;

const StatusRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: ${Padding.m};
  color: ${TextColors.Muted};
`;

const ClearButton = styled.button.attrs({ type: "button" })`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  background: transparent;
  color: ${Icons.Muted};
  cursor: pointer;
  padding: 2px;
  border-radius: ${Radii.xs};

  &:hover {
    color: ${Icons.Hover};
  }
`;

export function Combobox<T>({
  options: optionsProp,
  value,
  defaultValue = null,
  onChange,
  open,
  defaultOpen = false,
  onOpenChange,
  onInputChange,
  filter,
  shouldFilter = true,
  getOptionKey,
  placeholder = "Search...",
  emptyText = "No results found",
  loading = false,
  loadingText = "Loading...",
  label,
  disabled = false,
  invalid = false,
  errorText,
  clearable = false,
  id,
  className,
  menuMaxHeight = 280,
  // Portal by default (like Select): escapes overflow clipping and gets
  // CSS-anchor follow/flip. Set disablePortal to render inline instead.
  disablePortal = false,
  "aria-label": ariaLabel,
  renderOption,
}: ComboboxProps<T>): ReactElement {
  const getKey = useCallback(
    (optionValue: T) =>
      getOptionKey ? getOptionKey(optionValue) : String(optionValue),
    [getOptionKey],
  );

  const listboxId = `${useId()}-listbox`;
  const [query, setQuery] = useState("");
  const [activeIndexState, setActiveIndex] = useState(0);
  const [internalValue, setInternalValue] = useState<T | null>(defaultValue);
  const isValueControlled = value !== undefined;
  const selectedValue = isValueControlled ? value : internalValue;

  const [isOpen, setOpen] = useControllableState<boolean, false>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const options = useMemo(() => safeArray(optionsProp), [optionsProp]);

  const selectedOption = useMemo(
    () =>
      options.find(
        (option) =>
          selectedValue !== null &&
          selectedValue !== undefined &&
          getKey(option.value) === getKey(selectedValue),
      ),
    [getKey, options, selectedValue],
  );

  const filteredOptions = useMemo(() => {
    const search = query.trim();

    if (!search || !shouldFilter) {
      return options;
    }

    return options.filter((option) =>
      filter
        ? filter(option, search)
        : option.label.toLowerCase().includes(search.toLowerCase()),
    );
  }, [filter, options, query, shouldFilter]);

  // Clamp while deriving instead of syncing state in an effect.
  const activeIndex = Math.min(
    activeIndexState,
    Math.max(filteredOptions.length - 1, 0),
  );

  const closeMenu = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  }, [setOpen]);

  const openMenu = useCallback(() => {
    setOpen(true);
  }, [setOpen]);

  const commitOption = useCallback(
    (option: ComboboxOption<T>) => {
      if (option.disabled) {
        return;
      }

      if (!isValueControlled) {
        setInternalValue(option.value);
      }

      onChange?.(option.value, option);
      closeMenu();
    },
    [closeMenu, isValueControlled, onChange],
  );

  const clearSelection = useCallback(() => {
    if (!isValueControlled) {
      setInternalValue(null);
    }

    onChange?.(null);
    setQuery("");
  }, [isValueControlled, onChange]);

  const moveActive = useCallback(
    (direction: 1 | -1) => {
      if (filteredOptions.length === 0) {
        return;
      }

      setActiveIndex((index) => {
        let next = index;

        for (let step = 0; step < filteredOptions.length; step += 1) {
          next =
            (next + direction + filteredOptions.length) %
            filteredOptions.length;

          if (!filteredOptions[next]?.disabled) {
            return next;
          }
        }

        return index;
      });
    },
    [filteredOptions],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (isOpen) {
          moveActive(1);
        } else {
          openMenu();
        }
        break;

      case "ArrowUp":
        event.preventDefault();
        if (isOpen) {
          moveActive(-1);
        } else {
          openMenu();
        }
        break;

      case "Home":
        if (isOpen) {
          event.preventDefault();
          setActiveIndex(0);
        }
        break;

      case "End":
        if (isOpen) {
          event.preventDefault();
          setActiveIndex(Math.max(filteredOptions.length - 1, 0));
        }
        break;

      case "Enter": {
        const option = filteredOptions[activeIndex];

        if (isOpen && option) {
          event.preventDefault();
          commitOption(option);
        }
        break;
      }

      case "Escape":
        if (isOpen) {
          event.preventDefault();
          closeMenu();
        }
        break;

      case "Tab":
        if (isOpen) {
          closeMenu();
        }
        break;

      default:
        break;
    }
  };

  // Selection is committed on mouseup over a row (see handlers below), so
  // the trailing click must not commit a second time. The panel unmounts
  // on commit in the usual case, which already prevents the row's onClick;
  // this flag covers a controlled parent that keeps the menu open.
  const swallowNextClickRef = useRef(false);

  const getOptionFromEventTarget = (target: EventTarget | null) => {
    const row = (target as Element | null)?.closest?.('[data-role="option"]');
    const prefix = `${listboxId}-option-`;

    if (!row?.id.startsWith(prefix)) {
      return undefined;
    }

    const index = Number(row.id.slice(prefix.length));
    return Number.isInteger(index) ? filteredOptions[index] : undefined;
  };

  const handleMenuMouseDown = (event: ReactMouseEvent<HTMLDivElement>) => {
    swallowNextClickRef.current = false;

    if (getOptionFromEventTarget(event.target)) {
      // A mousedown on a plain div would move focus from the input to
      // <body>; prevent it so focus stays in the combobox after selecting.
      event.preventDefault();
    }
  };

  const handleMenuMouseUp = (event: ReactMouseEvent<HTMLDivElement>) => {
    const option = getOptionFromEventTarget(event.target);

    if (!option || option.disabled) {
      return;
    }

    // Commit on mouseup rather than relying on the row's click: if the
    // pointer drifts across a row boundary between press and release, the
    // browser dispatches click to the common ancestor (the panel) and the
    // selection would be lost. Releasing over a row selects that row,
    // matching native <select> behaviour.
    swallowNextClickRef.current = true;
    commitOption(option);
  };

  const handleMenuClickCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (!swallowNextClickRef.current) {
      return;
    }

    swallowNextClickRef.current = false;
    event.stopPropagation();
    event.preventDefault();
  };

  const handleQueryChange = (next: string) => {
    setQuery(next);
    setActiveIndex(0);
    onInputChange?.(next);

    if (!isOpen) {
      openMenu();
    }
  };

  const clickOutsideRef = useOnClickOutside((event) => {
    const target = event.target as HTMLElement | null;

    if (target?.closest?.("[data-mf-combobox-menu]")) {
      return;
    }

    closeMenu();
  });
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useMergedRefs<HTMLDivElement>(anchorRef, clickOutsideRef);

  // AnchoredLayer flips the portaled menu above the anchor near the
  // viewport bottom; measure the placed panel so the enter animation
  // rises from below instead of sliding down. Layout effect flushes
  // before paint, so the correct keyframes apply on the first frame.
  const menuPanelRef = useRef<HTMLDivElement | null>(null);
  const [menuAbove, setMenuAbove] = useState(false);
  useLayoutEffect(() => {
    if (!isOpen || disablePortal) {
      return;
    }

    const anchorEl = anchorRef.current;
    const panelEl = menuPanelRef.current;
    if (!anchorEl || !panelEl) {
      return;
    }

    const anchorRect = anchorEl.getBoundingClientRect();
    const panelRect = panelEl.getBoundingClientRect();
    setMenuAbove(panelRect.bottom <= anchorRect.top + 1);
  }, [isOpen, disablePortal]);

  const activeOption = filteredOptions[activeIndex];
  const activeOptionId =
    isOpen && activeOption ? `${listboxId}-option-${activeIndex}` : undefined;
  const hasOptions = !loading && filteredOptions.length > 0;
  const hasErrorText = errorText !== undefined && errorText !== "";
  const inputValue = isOpen ? query : (selectedOption?.label ?? "");

  return (
    <Root ref={rootRef} className={className} data-mf-combobox="">
      <InputField
        id={id}
        label={label}
        disabled={disabled}
        invalid={invalid || hasErrorText}
        // Hidden while open (like Select): the menu is anchored below the
        // Root, so keeping the message mounted would push it down.
        errorText={isOpen ? undefined : errorText}
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listboxId : undefined}
        aria-activedescendant={activeOptionId}
        aria-autocomplete="list"
        aria-label={label ? undefined : (ariaLabel ?? "Search")}
        autoComplete="off"
        placeholder={placeholder}
        value={inputValue}
        onChange={(event) => handleQueryChange(event.target.value)}
        onKeyDown={handleKeyDown}
        onClick={() => {
          if (!isOpen) {
            openMenu();
          }
        }}
        onFocus={(event) => {
          if (!isOpen && selectedOption) {
            event.target.select();
          }
        }}
      >
        <InputField.Icon>
          <IconMinor.MagnifyingGlass />
        </InputField.Icon>

        {clearable && selectedOption ? (
          <InputField.Controls>
            <ClearButton aria-label="Clear selection" onClick={clearSelection}>
              <IconMinor.Xmark />
            </ClearButton>
          </InputField.Controls>
        ) : null}
      </InputField>

      <AnchoredLayer
        open={isOpen}
        disablePortal={disablePortal}
        anchorRef={anchorRef}
        placement="bottom-start"
        offset={4}
        matchAnchorWidth
      >
        {isOpen ? (
          <MenuPanel
            ref={menuPanelRef}
            $above={menuAbove}
            id={listboxId}
            role={hasOptions ? "listbox" : undefined}
            aria-label={
              hasOptions ? (label ?? ariaLabel ?? "Options") : undefined
            }
            data-mf-combobox-menu=""
            $inline={disablePortal}
            $maxHeight={menuMaxHeight}
            onMouseDown={handleMenuMouseDown}
            onMouseUp={handleMenuMouseUp}
            onClickCapture={handleMenuClickCapture}
          >
            {loading ? (
              <StatusRow role="status">
                <span aria-hidden="true">
                  <Spinner small />
                </span>
                {loadingText}
              </StatusRow>
            ) : filteredOptions.length === 0 ? (
              <StatusRow role="status">{emptyText}</StatusRow>
            ) : (
              filteredOptions.map((option, index) => {
                const isActive = index === activeIndex;
                const isSelected = selectedOption
                  ? getKey(selectedOption.value) === getKey(option.value)
                  : false;

                return (
                  <MenuOption
                    key={getKey(option.value)}
                    id={`${listboxId}-option-${index}`}
                    option={option}
                    active={isActive}
                    ariaSelected={isSelected}
                    height={36}
                    onHover={() => {
                      if (!option.disabled) {
                        setActiveIndex(index);
                      }
                    }}
                    onSelect={() => commitOption(option)}
                    trailing={
                      isSelected ? (
                        <CheckTrailing aria-hidden="true">
                          <IconMinor.Check />
                        </CheckTrailing>
                      ) : undefined
                    }
                    renderContent={
                      renderOption ? () => renderOption(option) : undefined
                    }
                  />
                );
              })
            )}
          </MenuPanel>
        ) : null}
      </AnchoredLayer>
    </Root>
  );
}

const CheckTrailing = styled.span`
  display: inline-flex;
  color: ${Icons.Highlight};
  flex: none;
`;
