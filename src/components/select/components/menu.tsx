import { AnchoredLayer } from "components/overlay/anchored-layer";
import { Slide } from "components/transitions";
import { clamp } from "helpers/numbers";
import {
  defaultTo,
  is,
  isDefined,
  isNil,
  safeArray,
} from "helpers/safe-navigation";
import {
  JSX,
  memo,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Virtuoso, type VirtuosoHandle } from "react-virtuoso";
import { styled } from "styled-components";

import {
  DEFAULT_EMPTY_TEXT,
  DEFAULT_MENU_HEIGHT,
  DEFAULT_ROW_HEIGHT,
  IMenuRowProps,
  IOption,
  ItemData,
  labelPositionType,
  MenuComponentProps,
  menuPositionType,
} from "../types";
import {
  defaultGetOptionKey,
  getInlineMenuOffset,
  InlineMenuPosition,
} from "../utils";
import { EmptyOptionItem, SelectLabel } from "./helpers";
import { MenuContainer } from "./menu-container";
import { MenuRow, MenuRowWithMultiLevels } from "./menu-row";

const MenuPanel = styled.div<{ $disableInlinePosition?: boolean }>`
  position: ${({ $disableInlinePosition }) =>
    $disableInlinePosition ? "static" : "absolute"};
  width: 100%;
  inset-inline-start: 0;
`;

const MENU_BOTTOM_SPACER = 4;

const MenuFooterSpacer = styled.div`
  height: ${MENU_BOTTOM_SPACER}px;
`;

const MenuImpl = <T,>(props: MenuComponentProps<T>) => {
  const {
    rowHeight = DEFAULT_ROW_HEIGHT,
    selectedIndex,
    open,
    invalid,
    menuHeight = DEFAULT_MENU_HEIGHT,
    menuPosition = menuPositionType.BOTTOM,
    labelPosition = labelPositionType.TOP,
    label,
    multiLevel,
    menuComponent: MenuComponent,
    emptyText,
    search,
    multi,
    value,
    labelComponent,
    className,
    options: propOptions,
    onSelect,
    getOptionKey = defaultGetOptionKey,
    listboxId,

    // Portal by default: escapes overflow clipping and gets CSS-anchor
    // follow/flip. Set disablePortal to render the menu inline instead.
    disablePortal = false,
    portalContainer,
    anchorRef,
    portalPlacement,
    portalOffset = 4,
    viewportPadding = 8,
    matchAnchorWidth = true,
  } = props;

  const baseOptions = useMemo(() => safeArray(propOptions), [propOptions]);
  const isMultiLevel = is(multiLevel);
  const isMulti = is(multi);
  const [expandedParent, setExpandedParent] = useState<IOption<T> | null>(null);
  const options = useMemo(() => {
    if (!isMultiLevel || !expandedParent) {
      return baseOptions;
    }

    return [
      { ...expandedParent, isParent: true },
      ...safeArray(expandedParent.options),
    ];
  }, [baseOptions, expandedParent, isMultiLevel]);

  const listRef = useRef<VirtuosoHandle | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const contentHeight = options.length * rowHeight + MENU_BOTTOM_SPACER + 2;
  const height = clamp(contentHeight, rowHeight, menuHeight);

  // Inline mode has no portal to flip for us: measure the trigger on
  // open and compute the offset (with auto-flip) from real geometry.
  const [inlinePlacement, setInlinePlacement] = useState<{
    top: string;
    effectivePosition: InlineMenuPosition;
  } | null>(null);

  // Portal mode flips inside AnchoredLayer (CSS fallbacks / clamping),
  // which the preferred menuPosition can't see. Measure the placed
  // panel against the anchor on open so the Slide direction (and
  // shadow) follow the side actually used, not the preferred one.
  // Layout effect: flushes before paint, so Slide enters correctly.
  const [portalFlipped, setPortalFlipped] = useState(false);
  useLayoutEffect(() => {
    if (!is(open) || disablePortal !== false) {
      return;
    }

    const anchorEl = anchorRef?.current;
    const panelEl = panelRef.current;
    if (!anchorEl || !panelEl) {
      return;
    }

    const anchorRect = anchorEl.getBoundingClientRect();
    const panelRect = panelEl.getBoundingClientRect();
    const preferredTop = menuPosition === menuPositionType.TOP;
    const placedAbove = panelRect.bottom <= anchorRect.top + 1;
    const placedBelow = panelRect.top >= anchorRect.bottom - 1;
    const actualTop = placedAbove || (!placedBelow && preferredTop);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPortalFlipped(actualTop !== preferredTop);
  }, [open, disablePortal, anchorRef, menuPosition, height]);

  useLayoutEffect(() => {
    if (!is(open) || disablePortal === false) {
      return;
    }

    const anchorEl = anchorRef?.current;
    if (!anchorEl) {
      return;
    }

    const preferred =
      menuPosition === menuPositionType.TOP
        ? "top"
        : menuPosition === menuPositionType.AUTO
          ? "auto"
          : "bottom";
    // Measuring the mounted trigger is an external read; the layout
    // effect flushes before paint, so no stale offset is shown.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInlinePlacement(
      getInlineMenuOffset({
        anchorRect: anchorEl.getBoundingClientRect(),
        menuHeight: height,
        preferred,
        viewportPadding,
      }),
    );
  }, [open, disablePortal, anchorRef, menuPosition, height, viewportPadding]);
  const itemCount = options.length;
  const initialItemCount = Math.min(
    itemCount,
    Math.max(Math.ceil(height / rowHeight) + 2, 1),
  );

  const initialTopMostItemIndex = useMemo(() => {
    if (!is(open) || selectedIndex === undefined || selectedIndex < 0) {
      return 0;
    }

    return { index: selectedIndex, align: "center" as const };
  }, [open, selectedIndex]);

  const scrollSelectedRow = useCallback(() => {
    if (
      !is(open) ||
      !listRef.current ||
      selectedIndex === undefined ||
      selectedIndex < 0
    ) {
      return;
    }

    listRef.current.scrollToIndex({
      index: selectedIndex,
      align: "center",
      behavior: "auto",
    });
  }, [open, selectedIndex]);

  useLayoutEffect(() => {
    if (!is(open)) {
      return;
    }

    const frameId = window.requestAnimationFrame(() => {
      scrollSelectedRow();
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [open, options.length, height, scrollSelectedRow]);

  const handleSelect = useCallback(
    (nextValue: T, option: IOption<T>) => {
      // Disabled options are never committable (mouse or keyboard);
      // Select's onOptionSelect guards too, this keeps the menu honest
      // even with a custom onSelect.
      if (option.disabled) {
        return;
      }

      if (Array.isArray(value) && isMulti) {
        const nextKey = getOptionKey(nextValue);

        const found = value.some((item) => getOptionKey(item) === nextKey);
        const values = found
          ? value.filter((item) => getOptionKey(item) !== nextKey)
          : [...value, nextValue];

        onSelect(values, option);
        return;
      }

      onSelect(nextValue, option);
    },
    [getOptionKey, isMulti, onSelect, value],
  );

  const handleExpand = useCallback((option: IOption<T>) => {
    setExpandedParent(option);
  }, []);

  const handleReturn = useCallback(() => {
    setExpandedParent(null);
  }, []);

  const handleExited = useCallback(() => {
    if (isMultiLevel) {
      setExpandedParent(null);
    }
  }, [isMultiLevel]);

  const normalizedValue = useMemo<T[]>(() => {
    if (isMulti && Array.isArray(value)) {
      return value;
    }

    if (isNil(value) || Array.isArray(value)) {
      return [];
    }

    return [value];
  }, [isMulti, value]);

  const activeKeys = useMemo(
    () => new Set(normalizedValue.map((item) => getOptionKey(item))),
    [normalizedValue, getOptionKey],
  );

  const flatItemData: ItemData<T> = useMemo(
    () => ({
      options,
      value: normalizedValue,
      activeKeys,
      multi: isMulti,
      selectedIndex,
      rowHeight,
      labelComponent,
      getOptionKey,
      onSelect: handleSelect,
      listboxId,
    }),
    [
      activeKeys,
      getOptionKey,
      handleSelect,
      isMulti,
      labelComponent,
      listboxId,
      normalizedValue,
      options,
      rowHeight,
      selectedIndex,
    ],
  );

  const multiLevelItemData: ItemData<T> = useMemo(
    () => ({
      ...flatItemData,
      search,
      onExpand: handleExpand,
      onReturn: handleReturn,
    }),
    [flatItemData, handleExpand, handleReturn, search],
  );
  const itemData = isMultiLevel ? multiLevelItemData : flatItemData;

  const getItemKey = useCallback(
    (index: number, option?: IOption<T>) =>
      option
        ? `${is(option.isParent) ? "parent" : "option"}-${getOptionKey(option.value)}-${index}`
        : index,
    [getOptionKey],
  );

  const renderMenuRow = useCallback(
    (index: number, option?: IOption<T>) => {
      if (!option) {
        return null;
      }

      const rowProps: IMenuRowProps<T> = {
        index,
        data: itemData,
        style: {
          height: rowHeight,
          boxSizing: "border-box",
        },
      };

      return <MenuRow {...rowProps} />;
    },
    [itemData, rowHeight],
  );

  const renderMultiLevelMenuRow = useCallback(
    (index: number, option?: IOption<T>) => {
      if (!option) {
        return null;
      }

      const rowProps: IMenuRowProps<T> = {
        index,
        data: itemData,
        style: {
          height: rowHeight,
          boxSizing: "border-box",
        },
      };

      return <MenuRowWithMultiLevels {...rowProps} />;
    },
    [itemData, rowHeight],
  );

  const preferredIsTop = menuPosition === menuPositionType.TOP;
  const effectiveMenuPosition: "top" | "bottom" =
    disablePortal === false
      ? portalFlipped
        ? preferredIsTop
          ? "bottom"
          : "top"
        : preferredIsTop
          ? "top"
          : "bottom"
      : (inlinePlacement?.effectivePosition ??
        (preferredIsTop ? "top" : "bottom"));

  const renderList = useCallback(() => {
    if (isDefined(MenuComponent)) {
      return <MenuComponent {...props} options={options} />;
    }

    if (itemCount === 0) {
      return (
        <EmptyOptionItem
          $menuPosition={effectiveMenuPosition}
          role="presentation"
        >
          <SelectLabel>
            <p>{defaultTo(emptyText, DEFAULT_EMPTY_TEXT)}</p>
          </SelectLabel>
        </EmptyOptionItem>
      );
    }

    return (
      <Virtuoso<IOption<T>>
        className="menu-list"
        ref={listRef}
        data={options}
        components={{ Footer: MenuFooterSpacer }}
        fixedItemHeight={rowHeight}
        initialItemCount={initialItemCount}
        initialTopMostItemIndex={initialTopMostItemIndex}
        computeItemKey={getItemKey}
        itemContent={isMultiLevel ? renderMultiLevelMenuRow : renderMenuRow}
        style={{ height, width: "100%" }}
      />
    );
  }, [
    MenuComponent,
    props,
    options,
    itemCount,
    effectiveMenuPosition,
    emptyText,
    rowHeight,
    initialItemCount,
    initialTopMostItemIndex,
    getItemKey,
    isMultiLevel,
    renderMultiLevelMenuRow,
    renderMenuRow,
    height,
  ]);

  // Portal placement: explicit portalPlacement wins; otherwise derive
  // from menuPosition ("auto" prefers bottom — AnchoredLayer flips).
  const resolvedPlacement =
    portalPlacement ??
    (menuPosition === menuPositionType.TOP ? "top-start" : "bottom-start");

  return (
    <AnchoredLayer
      open={open}
      disablePortal={disablePortal}
      portalContainer={portalContainer}
      anchorRef={anchorRef}
      placement={resolvedPlacement}
      offset={portalOffset}
      viewportPadding={viewportPadding}
      matchAnchorWidth={matchAnchorWidth}
    >
      {/* Keyed by the effective side: when measurement flips the side
          after first render, remounting Slide replays the enter
          transition from the correct offset. Without this, the layout
          read that measures the panel/anchor forces a style recalc with
          the preferred-side offset, and the transition captures that as
          its start value — animating the wrong way even though the
          direction prop flips before paint. */}
      <Slide
        key={effectiveMenuPosition}
        in={open}
        timeout={{ enter: 180, exit: 140 }}
        direction={effectiveMenuPosition === "top" ? "up" : "down"}
        mountOnEnter
        unmountOnExit
        enter
        exit
        onExited={handleExited}
      >
        <MenuContainer
          ref={panelRef}
          disableInlinePosition={!disablePortal}
          inlineTop={inlinePlacement?.top}
          className={className}
          invalid={invalid}
          label={label}
          menuHeight={height}
          menuPosition={effectiveMenuPosition}
          labelPosition={labelPosition}
          listboxId={listboxId}
          multi={isMulti}
        >
          <MenuPanel $disableInlinePosition={!disablePortal}>
            {renderList()}
          </MenuPanel>
        </MenuContainer>
      </Slide>
    </AnchoredLayer>
  );
};

export const Menu = memo(MenuImpl) as <T>(
  props: MenuComponentProps<T>,
) => JSX.Element;
