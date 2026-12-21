import { IconMinor } from "components/icon";
import { Kbd } from "components/kbd";
import { ModalBase, type ModalMaxWidth } from "components/modal";
import { Spinner } from "components/spinner";
import { Borders, Surface, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Gap, Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { isDefined } from "helpers/safe-navigation";
import {
  ChangeEvent,
  Fragment,
  KeyboardEvent as ReactKeyboardEvent,
  ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { styled } from "styled-components";

export type CommandPaletteItem = {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  group?: string;
  /** Extra terms matched by the default filter. */
  keywords?: string[];
  /** Rendered as a keyboard hint on the right side. */
  shortcut?: string;
  disabled?: boolean;
  onSelect?: () => void;
};

export type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CommandPaletteItem[];
  onSelect?: (item: CommandPaletteItem) => void;
  placeholder?: string;
  emptyText?: string;
  loadingText?: string;
  title?: string;
  listLabel?: string;
  filter?: (item: CommandPaletteItem, query: string) => boolean;
  loading?: boolean;
  footer?: ReactNode;
  /** When true, Cmd/Ctrl+K toggles the palette. */
  hotkey?: boolean;
  maxWidth?: ModalMaxWidth;
};

const Root = styled.div`
  display: flex;
  flex-direction: column;
  max-height: min(60vh, 480px);
`;

const SearchRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${Gap.xs};
  padding: ${Padding.s} ${Padding.m};
  border-bottom: 1px solid ${Borders.Default.Muted};
  color: ${TextColors.Muted};
`;

const SearchInput = styled.input`
  flex: 1 1 auto;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: inherit;
  font: inherit;
  padding: ${Padding.xs} 0;

  &::placeholder {
    color: ${TextColors.Muted};
  }
`;

const List = styled.div`
  flex: 1 1 auto;
  overflow-y: auto;
  padding: ${Padding.xs};
  min-height: 48px;
`;

const GroupLabel = styled.div.attrs({ role: "presentation" })`
  ${TypographyStyles.Caption};
  color: ${TextColors.Muted};
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: ${Padding.xs} ${Padding.s} ${Padding.xxs};
`;

const OptionItem = styled.div<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: ${Gap.s};
  padding: ${Padding.xs} ${Padding.s};
  border-radius: ${Radii.md};
  cursor: pointer;
  background: ${({ $active }) =>
    $active ? Surface.Selected.Soft : "transparent"};
  color: ${TextColors.Default};

  &[aria-disabled="true"] {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &:not([aria-disabled="true"]):hover {
    background: ${({ $active }) =>
      $active ? Surface.Selected.Soft : Surface.Default.Hover};
  }
`;

const IconFrame = styled.span`
  display: inline-flex;
  flex: 0 0 auto;
  color: ${TextColors.Muted};
`;

const OptionText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1 1 auto;
`;

const OptionLabel = styled.span`
  ${TypographyStyles.Body};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const OptionDescription = styled.span`
  ${TypographyStyles.Caption};
  color: ${TextColors.Neutral};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const StateRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${Gap.xs};
  padding: ${Padding.l};
  color: ${TextColors.Muted};
  ${TypographyStyles.Body};
`;

const FooterBar = styled.div`
  display: flex;
  align-items: center;
  gap: ${Gap.m};
  padding: ${Padding.xs} ${Padding.m};
  border-top: 1px solid ${Borders.Default.Muted};
  color: ${TextColors.Muted};
  ${TypographyStyles.Caption};
`;

const Hint = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${Gap.xxs};
`;

function defaultFilter(item: CommandPaletteItem, query: string): boolean {
  const normalized = query.trim().toLowerCase();

  if (!normalized) {
    return true;
  }

  const haystack = [item.label, item.description, ...(item.keywords ?? [])]
    .filter((part): part is string => isDefined(part))
    .map((part) => part.toLowerCase());

  return haystack.some((part) => part.includes(normalized));
}

export function CommandPalette({
  open,
  onOpenChange,
  items,
  onSelect,
  placeholder = "Type a command or search...",
  emptyText = "No results found.",
  loadingText = "Loading...",
  title = "Command palette",
  listLabel = "Commands",
  filter = defaultFilter,
  loading = false,
  footer,
  hotkey = false,
  maxWidth = "md",
}: CommandPaletteProps) {
  const listId = `command-list-${useId()}`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(
    () => items.filter((item) => filter(item, query)),
    [items, query, filter],
  );

  const safeActiveIndex =
    filtered.length === 0 ? -1 : Math.min(activeIndex, filtered.length - 1);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setQuery("");
      setActiveIndex(0);
    }
    onOpenChange(nextOpen);
  };

  useEffect(() => {
    if (!open) {
      return;
    }

    const active = listRef.current?.querySelector('[data-active="true"]');
    if (active && typeof active.scrollIntoView === "function") {
      active.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex, open, filtered]);

  useEffect(() => {
    if (!hotkey) {
      return;
    }

    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) {
          setQuery("");
          setActiveIndex(0);
        }
        onOpenChange(!open);
      }
    };

    document.addEventListener("keydown", handler);

    return () => document.removeEventListener("keydown", handler);
  }, [hotkey, open, onOpenChange]);

  const moveActive = (direction: 1 | -1) => {
    if (filtered.length === 0) {
      return;
    }

    if (safeActiveIndex === -1) {
      setActiveIndex(direction === 1 ? 0 : filtered.length - 1);
      return;
    }

    let next = safeActiveIndex;
    for (let step = 0; step < filtered.length; step += 1) {
      next = (next + direction + filtered.length) % filtered.length;
      if (!filtered[next].disabled) {
        break;
      }
    }

    setActiveIndex(next);
  };

  const selectItem = (item: CommandPaletteItem) => {
    if (item.disabled) {
      return;
    }

    item.onSelect?.();
    onSelect?.(item);
    handleOpenChange(false);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        moveActive(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveActive(-1);
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(Math.max(filtered.length - 1, 0));
        break;
      case "Enter": {
        event.preventDefault();
        const item = filtered[safeActiveIndex];
        if (item) {
          selectItem(item);
        }
        break;
      }
      default:
        break;
    }
  };

  const hasListbox = !loading && filtered.length > 0;
  const activeOptionId =
    hasListbox && filtered[safeActiveIndex] !== undefined
      ? `${listId}-option-${safeActiveIndex}`
      : undefined;

  return (
    <ModalBase
      open={open}
      onClose={() => handleOpenChange(false)}
      maxWidth={maxWidth}
      scroll="paper"
      aria-label={title}
      initialFocusRef={inputRef}
    >
      <Root>
        <SearchRow>
          <IconMinor.MagnifyingGlass aria-hidden="true" />
          <SearchInput
            ref={inputRef}
            value={query}
            placeholder={placeholder}
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={activeOptionId}
            aria-autocomplete="list"
            aria-label={listLabel}
          />
          <Kbd>esc</Kbd>
        </SearchRow>

        <List
          id={listId}
          role={hasListbox ? "listbox" : "status"}
          aria-label={listLabel}
          ref={listRef}
        >
          {loading ? (
            <StateRow>
              <Spinner small />
              {loadingText}
            </StateRow>
          ) : filtered.length === 0 ? (
            <StateRow>{emptyText}</StateRow>
          ) : (
            filtered.map((item, index) => (
              <Fragment key={item.id}>
                {item.group !== undefined &&
                  item.group !== filtered[index - 1]?.group && (
                    <GroupLabel>{item.group}</GroupLabel>
                  )}
                <OptionItem
                  id={`${listId}-option-${index}`}
                  role="option"
                  aria-selected={index === safeActiveIndex}
                  aria-disabled={item.disabled || undefined}
                  data-active={index === safeActiveIndex}
                  $active={index === safeActiveIndex}
                  onClick={() => selectItem(item)}
                  onMouseMove={() => setActiveIndex(index)}
                >
                  {isDefined(item.icon) && (
                    <IconFrame aria-hidden="true">{item.icon}</IconFrame>
                  )}
                  <OptionText>
                    <OptionLabel>{item.label}</OptionLabel>
                    {isDefined(item.description) && (
                      <OptionDescription>{item.description}</OptionDescription>
                    )}
                  </OptionText>
                  {isDefined(item.shortcut) && <Kbd>{item.shortcut}</Kbd>}
                </OptionItem>
              </Fragment>
            ))
          )}
        </List>

        <FooterBar>
          {footer ?? (
            <>
              <Hint>
                <Kbd>↑</Kbd>
                <Kbd>↓</Kbd> navigate
              </Hint>
              <Hint>
                <Kbd>↵</Kbd> select
              </Hint>
              <Hint>
                <Kbd>esc</Kbd> close
              </Hint>
            </>
          )}
        </FooterBar>
      </Root>
    </ModalBase>
  );
}
