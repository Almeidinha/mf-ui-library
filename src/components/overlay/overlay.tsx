import { Background } from "foundation/colors";
import { ZIndex } from "foundation/z-index";
import { useLockBodyScroll } from "hooks/useLockBodyScroll";
import React, { useRef } from "react";
import { css, keyframes, styled } from "styled-components";

const fadeIn = keyframes`
  from { opacity: .4; }
  to { opacity: 1; }
`;

type OverlayScroll = "body" | "content" | "none";

type OverlayProps = {
  open: boolean;
  children?: React.ReactNode;
  onOverlayClick?: () => void;
  lockBodyScroll?: boolean;
  zIndex?: number;
  transparent?: boolean;
  padded?: boolean;
  scroll?: "body" | "content" | "none";
  fullScreen?: boolean;
  animated?: boolean;
};

const OverlayFrame = styled.div<{
  $zIndex: number;
  $transparent: boolean;
  $padded: boolean;
  $scroll: OverlayScroll;
  $fullScreen: boolean;
  $animated: boolean;
}>`
  position: fixed;
  inset: 0;
  z-index: ${({ $zIndex }) => $zIndex};
  background-color: ${({ $transparent }) =>
    $transparent ? "transparent" : Background.Overlay};
  display: grid;

  ${({ $animated }) =>
    $animated &&
    css`
      animation: ${fadeIn} 0.2s ease-out;
    `}

  ${({ $fullScreen, $padded }) =>
    $fullScreen
      ? css`
          padding: 0;
        `
      : css`
          padding: ${$padded ? "16px" : "0"};
        `}

  ${({ $scroll, $fullScreen }) =>
    $scroll === "body"
      ? css`
          place-items: ${$fullScreen ? "stretch" : "start center"};
          overflow-y: auto;
          overflow-x: hidden;
        `
      : $scroll === "content"
        ? css`
            place-items: center;
            overflow: hidden;
          `
        : css`
            place-items: center;
            overflow: hidden;
          `}

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export function Overlay({
  open,
  children,
  onOverlayClick,
  lockBodyScroll = false,
  zIndex = ZIndex.overlay,
  transparent = false,
  padded = true,
  scroll = "none",
  fullScreen = false,
  animated = true,
}: OverlayProps) {
  useLockBodyScroll(open && lockBodyScroll);
  // null = no preceding mouse event recorded (bare/synthetic click, e.g.
  // from assistive tech), which must still count as an overlay click.
  const pointerDownOnOverlayRef = useRef<boolean | null>(null);
  const pointerUpOnOverlayRef = useRef<boolean | null>(null);

  if (!open) {
    return null;
  }

  // Only treat it as an overlay click when the press both starts and
  // ends on the overlay itself; a click after dragging from the panel
  // onto the backdrop (or vice versa) has the overlay as its common
  // ancestor and would otherwise spuriously close.
  const handleMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    pointerDownOnOverlayRef.current = event.target === event.currentTarget;
  };

  const handleMouseUp = (event: React.MouseEvent<HTMLDivElement>) => {
    pointerUpOnOverlayRef.current = event.target === event.currentTarget;
  };

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const shouldClose =
      event.target === event.currentTarget &&
      pointerDownOnOverlayRef.current !== false &&
      pointerUpOnOverlayRef.current !== false;
    pointerDownOnOverlayRef.current = null;
    pointerUpOnOverlayRef.current = null;

    if (!shouldClose) {
      return;
    }

    onOverlayClick?.();
  };

  return (
    <OverlayFrame
      $zIndex={zIndex}
      $transparent={transparent}
      $padded={padded}
      $scroll={scroll}
      $fullScreen={fullScreen}
      $animated={animated}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onClick={handleClick}
    >
      {children}
    </OverlayFrame>
  );
}
