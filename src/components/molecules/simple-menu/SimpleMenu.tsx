import { useMenuFocus } from "components/menu-core/use-menu-focus";
import { Button } from "components/molecules/button";
import { AnchoredLayer } from "components/overlay/anchored-layer";
import { CardFrame } from "components/shared-styled-components";
import { Radii } from "foundation/radii";
import { Gap, Margin, Padding } from "foundation/spacing";
import { useOnClickOutside } from "hooks";
import {
  ReactNode,
  RefObject,
  useCallback,
  useId,
  useRef,
  useState,
} from "react";
import { css, keyframes, styled } from "styled-components";

const grow = keyframes`
  from { transform: scale(.6) }
  to { transform: scale(1) }
`;

type SimpleMenuPosition =
  | "bottom-end"
  | "bottom-start"
  | "top-end"
  | "top-start";

export type SimpleMenuProps = {
  children: ReactNode;
  className?: string;
  usePortal?: boolean;
  anchorRef?: RefObject<HTMLElement | null>;
  open?: boolean;
  onClose?: () => void;

  width?: number | string;
  offset?: number;
  position?: SimpleMenuPosition;
  zIndex?: number;
};

const SimpleMenuFrame = styled(CardFrame)<{
  $inline: boolean;
  $width: string;
  $zIndex: number;
  $position: SimpleMenuPosition;
}>`
  padding: ${Padding.xxs};
  display: flex;
  flex-direction: column;
  gap: ${Gap.xxxs};

  ${({ $inline, $position }) =>
    $inline
      ? css`
          position: absolute;
          ${$position.startsWith("bottom")
            ? css`
                top: calc(100% + 4px);
              `
            : css`
                bottom: calc(100% + 4px);
              `}

          ${$position.endsWith("end")
            ? css`
                right: 0;
                transform-origin: top right;
              `
            : css`
                left: 0;
                transform-origin: top left;
              `}
          visibility: visible;
        `
      : css`
          position: relative;
        `}

  z-index: ${({ $zIndex }) => $zIndex};
  width: ${({ $width }) => $width};
  will-change: transform;
  animation: ${grow} 0.12s ease-out;

  ul {
    margin: ${Margin.none};
    padding: ${Padding.none};
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

function toCssSize(value?: number | string, fallback = "240px") {
  if (typeof value === "number") {
    return `${value}px`;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();

    return /^\d+(\.\d+)?$/.test(trimmed) ? `${trimmed}px` : value;
  }

  return fallback;
}

export function SimpleMenu({
  children,
  className,
  usePortal = true,
  anchorRef,
  open = true,
  onClose,
  width = 240,
  offset = 4,
  position = "bottom-end",
  zIndex = 2000,
}: SimpleMenuProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const menuId = useId();

  const resolvedWidth = toCssSize(width);
  // A portal is anchored to anchorRef; without one (legacy bare usage)
  // fall back to inline rendering instead of pinning to the corner.
  const portal = usePortal && Boolean(anchorRef);
  const { handleKeyDown } = useMenuFocus({
    containerRef: frameRef,
    anchorRef,
    onClose,
    enabled: open,
  });

  if (!open) {
    return null;
  }

  const content = (
    <SimpleMenuFrame
      as="div"
      ref={frameRef}
      className={className}
      id={menuId}
      data-mf-simple-menu=""
      role="menu"
      tabIndex={-1}
      onKeyDownCapture={handleKeyDown}
      $inline={!portal}
      $width={resolvedWidth}
      $zIndex={zIndex}
      $position={position}
    >
      {children}
    </SimpleMenuFrame>
  );

  if (!portal) {
    return content;
  }

  return (
    <AnchoredLayer
      open={open}
      disablePortal={false}
      anchorRef={anchorRef}
      placement={position}
      offset={offset}
      matchAnchorWidth={false}
      zIndex={zIndex}
    >
      {content}
    </AnchoredLayer>
  );
}

export const SimpleMenuItem = styled(Button).attrs({
  type: "button",
  role: "menuitem",
  large: true,
})<{
  destructive?: boolean;
}>`
  padding: ${Padding.s};
  border: none;
  width: 100%;
  justify-content: flex-start;
  border-radius: ${Radii.md};
  box-sizing: border-box;
`;

type UseSimpleMenuStateOptions = {
  closeOnItemSelect?: boolean;
};

export function useSimpleMenuState(options?: UseSimpleMenuStateOptions) {
  const { closeOnItemSelect = false } = options ?? {};
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  const onItemSelect = useCallback(() => {
    if (closeOnItemSelect) {
      setIsOpen(false);
    }
  }, [closeOnItemSelect]);

  const withItemAction = useCallback(
    <T extends (...args: unknown[]) => void>(callback?: T) =>
      (...args: Parameters<T>) => {
        callback?.(...args);
        if (closeOnItemSelect) {
          setIsOpen(false);
        }
      },
    [closeOnItemSelect],
  );

  const ref = useOnClickOutside((event) => {
    // Portaled menus render outside the trigger wrapper in the DOM, so a
    // mousedown on a menu item looks "outside" and would close (and
    // unmount) the menu before the item's click ever fires. Exempt it.
    const target = event.target as Element | null;
    if (target?.closest?.("[data-mf-simple-menu]")) {
      return;
    }
    setIsOpen((prev) => (prev ? false : prev));
  });

  return {
    isOpen,
    toggle,
    open,
    close,
    onItemSelect,
    withItemAction,
    clickOutsideRef: ref,
  };
}
