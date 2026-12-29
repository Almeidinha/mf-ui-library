import { Flex } from "components/layout";
import { MenuOption } from "components/menu-core/menu-option";
import {
  addAnchorName,
  ensureAnchorTryStyles,
  removeAnchorName,
  supportsCssAnchorPositioning,
} from "components/overlay/anchored-layer";
import { Slide } from "components/transitions";
import { Label } from "components/typography";
import { Borders, Surface } from "foundation/colors";
import { Padding } from "foundation/spacing";
import { ZIndex } from "foundation/z-index";
import { clamp } from "helpers/numbers";
import { getCssAnchorPlacement } from "helpers/portal-position";
import { isNilOrEmpty, safeArray } from "helpers/safe-navigation";
import { useRepositionOnScroll } from "hooks";
import React, {
  JSX,
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { createPortal } from "react-dom";
import { styled } from "styled-components";

import { IOption, SelectLabelComponent } from "../select/types";
import { ROW_HEIGHT } from "./helper";

type OptionMultiLevelExpandedProps<T> = {
  option: IOption<T>;
  selectedValues: T[];
  selected?: boolean;
  height?: number;
  width?: number;
  className?: string;
  labelComponent?: SelectLabelComponent<T>;

  getOptionKey: (value: T) => string;
  onSelect: (value: T, option: IOption<T>) => void;
  onExpand?: (option: IOption<T>) => void;
  onReturn?: () => void;

  expandedKeys: Set<string>;
  containerRef: React.RefObject<HTMLDivElement | null>;
};

type FixedPos = { top: number; left: number; maxHeight: number };

const PortalMenuFrame = styled.div<{
  $width?: number;
}>`
  border: 1px solid ${Borders.Default.Muted};
  border-radius: 5px;
  padding-bottom: ${Padding.xxs};
  box-sizing: border-box;
  background-color: ${Surface.Default.Default};
  overflow-y: auto;
  width: ${({ $width }) => ($width ? `${$width}px` : "auto")};
`;

function computeSubmenuPosition(args: {
  anchorEl: HTMLElement;
  containerEl?: HTMLElement | null;
  menuWidth: number;
  offset: number;
}): FixedPos {
  const { anchorEl, containerEl, menuWidth, offset } = args;

  const anchorRect = anchorEl.getBoundingClientRect();
  const containerRect = containerEl?.getBoundingClientRect();

  const viewportW = window.innerWidth;
  const viewportH = window.innerHeight;

  const rightLeft = anchorRect.right + offset;
  const leftLeft = anchorRect.left - offset - menuWidth;

  const fitsRight = rightLeft + menuWidth <= viewportW;
  const left = fitsRight ? rightLeft : leftLeft;

  const baseTop = containerRect?.top ?? anchorRect.top;

  const topMin = 0;
  const topMax = Math.max(topMin, viewportH - ROW_HEIGHT);
  const top = clamp(baseTop, topMin, topMax);

  const maxHeight = Math.max(ROW_HEIGHT, viewportH - top);

  return { top, left, maxHeight };
}

const OptionMultiLevelExpandedComponentImpl = <T,>({
  selected,
  labelComponent,
  option,
  height,
  width,
  selectedValues,
  expandedKeys,
  containerRef,
  onExpand,
  onSelect,
  onReturn,
  getOptionKey,
}: OptionMultiLevelExpandedProps<T>) => {
  const CustomLabel = labelComponent || Label;
  const active = useMemo(
    () =>
      selectedValues.some(
        (v) => getOptionKey(v) === getOptionKey(option.value),
      ),
    [selectedValues, option.value, getOptionKey],
  );

  const optionKey = useMemo(
    () => getOptionKey(option.value),
    [option.value, getOptionKey],
  );

  const isExpanded = expandedKeys.has(optionKey);
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const anchorNameTargetRef = useRef<HTMLElement | null>(null);
  const anchorName = `--mf-submenu-${useId().replace(/[^A-Za-z0-9_-]/g, "")}`;
  const cssAnchorEnabled = isExpanded && supportsCssAnchorPositioning();
  const posRef = useRef<FixedPos>({
    top: 0,
    left: 0,
    maxHeight: 300,
  });

  const applyPos = useCallback((pos: FixedPos) => {
    posRef.current = pos;
    const frameEl = frameRef.current;
    if (frameEl) {
      frameEl.style.transform = `translate3d(${pos.left}px, ${pos.top}px, 0)`;
      frameEl.style.maxHeight = `${pos.maxHeight}px`;
    }
  }, []);

  const setFrameRef = useCallback(
    (node: HTMLDivElement | null) => {
      frameRef.current = node;
      if (node) {
        applyPos(posRef.current);
      }
    },
    [applyPos],
  );

  // CSS anchor positioning: the fixed wrapper follows the row natively
  // during scroll (no JS lag); only maxHeight remains JS-computed because
  // anchor() is not usable inside max-height. Falls back to the imperative
  // transform path where unsupported.
  const syncCssSubmenu = useCallback(() => {
    if (!cssAnchorEnabled) {
      return;
    }
    const wrapperEl = wrapperRef.current;
    const anchorEl = anchorRef.current;
    const frameEl = frameRef.current;
    if (!wrapperEl || !anchorEl || !frameEl) {
      return;
    }

    ensureAnchorTryStyles();

    if (anchorNameTargetRef.current !== anchorEl) {
      if (anchorNameTargetRef.current) {
        removeAnchorName(anchorNameTargetRef.current, anchorName);
      }
      addAnchorName(anchorEl, anchorName);
      anchorNameTargetRef.current = anchorEl;
    }

    const cssPlacement = getCssAnchorPlacement("right-start", false);
    const style = wrapperEl.style;
    style.setProperty("--mf-offset", "8px");
    style.setProperty("position-anchor", anchorName);
    style.setProperty(
      "position-try-fallbacks",
      cssPlacement.fallbacks.join(", "),
    );
    style.setProperty("top", cssPlacement.insets.top);
    style.setProperty("right", cssPlacement.insets.right);
    style.setProperty("bottom", cssPlacement.insets.bottom);
    style.setProperty("left", cssPlacement.insets.left);
    style.setProperty("margin-top", "0px");
    style.setProperty("margin-right", "0px");
    style.setProperty("margin-bottom", "0px");
    style.setProperty("margin-left", "8px");
    style.setProperty("translate", cssPlacement.translate);

    frameEl.style.transform = "";
    const anchorRect = anchorEl.getBoundingClientRect();
    frameEl.style.maxHeight = `${Math.max(
      ROW_HEIGHT,
      window.innerHeight - anchorRect.top,
    )}px`;
  }, [anchorName, cssAnchorEnabled]);

  const hasChildren = !isNilOrEmpty(option?.options);

  const updatePosition = useCallback(() => {
    if (cssAnchorEnabled) {
      syncCssSubmenu();
      return;
    }

    const anchorEl = anchorRef.current;
    if (!anchorEl) {
      return;
    }

    const menuWidth =
      width ?? anchorRef.current?.getBoundingClientRect().width ?? 250;

    applyPos(
      computeSubmenuPosition({
        anchorEl,
        containerEl: containerRef.current,
        menuWidth,
        offset: 8,
      }),
    );
  }, [applyPos, containerRef, width, cssAnchorEnabled, syncCssSubmenu]);

  useLayoutEffect(() => {
    if (!isExpanded) {
      return;
    }
    updatePosition();
  }, [isExpanded, updatePosition]);

  // Row DOM nodes can swap (virtualized list recycling) without other
  // identities changing; reconcile the anchor name after every commit.
  useLayoutEffect(() => {
    if (cssAnchorEnabled) {
      syncCssSubmenu();
    }
  });

  useEffect(() => {
    const target = anchorNameTargetRef.current;
    return () => {
      if (target) {
        removeAnchorName(target, anchorName);
      }
    };
  }, [anchorName, cssAnchorEnabled]);

  useRepositionOnScroll({
    enabled: isExpanded,
    onReposition: updatePosition,
    scrollContainerRef: containerRef,
  });

  return (
    <>
      <MenuOption
        rowRef={anchorRef}
        option={option}
        active={active}
        selected={selected}
        height={height}
        role="menuitem"
        tabIndex={-1}
        withExpandIcon
        renderContent={(currentOption, isActive) => (
          <CustomLabel
            type="option"
            active={isActive}
            {...currentOption}
            style={{ paddingInlineStart: 8 }}
          >
            <Flex>
              {currentOption.icon}
              {currentOption.label}
            </Flex>
          </CustomLabel>
        )}
        onSelect={onSelect}
        onExpand={onExpand}
        onReturn={onReturn}
      />

      {createPortal(
        <Slide
          in={isExpanded === true && hasChildren}
          direction="right"
          mountOnEnter
          unmountOnExit
        >
          {/* The fixed wrapper is the element Slide clones/animates; the
              frame inside carries the imperative positioning transform.
              They must be separate nodes: Slide merges its own transform
              into its child, which would clobber the positioning. */}
          <div
            ref={wrapperRef}
            style={{ position: "fixed", top: 0, left: 0, zIndex: ZIndex.menu }}
          >
            <PortalMenuFrame role="menu" ref={setFrameRef} $width={width}>
              {safeArray(option?.options).map((subOption) => (
                <OptionMultiLevelExpandedComponent<T>
                  key={getOptionKey(subOption.value)}
                  option={subOption}
                  labelComponent={CustomLabel}
                  height={height}
                  width={width}
                  selectedValues={selectedValues}
                  onSelect={onSelect}
                  onExpand={onExpand}
                  onReturn={onReturn}
                  getOptionKey={getOptionKey}
                  expandedKeys={expandedKeys}
                  containerRef={containerRef}
                />
              ))}
            </PortalMenuFrame>
          </div>
        </Slide>,
        document.body,
      )}
    </>
  );
};

export const OptionMultiLevelExpandedComponent = memo(
  OptionMultiLevelExpandedComponentImpl,
) as <T>(props: OptionMultiLevelExpandedProps<T>) => JSX.Element;
