import { clamp } from "@helpers";

export type ViewportPadding = number;

export type Placement =
  | "bottom-start"
  | "bottom-end"
  | "top-start"
  | "top-end"
  | "right-start"
  | "left-start"
  | "top"
  | "bottom"
  | "left"
  | "right";

export type FixedPos = {
  top: number;
  left: number;
  maxHeight?: number;
};

/** Only start/end placements on the inline axis depend on direction. */
export function needsDirection(placement: Placement): boolean {
  return (
    placement === "bottom-start" ||
    placement === "bottom-end" ||
    placement === "top-start" ||
    placement === "top-end"
  );
}

/**
 * Whether the anchor sits in an RTL context. An explicit [dir] ancestor
 * answers without forcing style recalculation; otherwise fall back to the
 * computed direction (covers stylesheet-driven direction).
 */
export function isAnchorRtl(anchorEl: HTMLElement): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  const dirAttr = anchorEl.closest?.("[dir]")?.getAttribute("dir");
  return dirAttr === "rtl"
    ? true
    : dirAttr
      ? false
      : window.getComputedStyle(anchorEl).direction === "rtl";
}

export type CssAnchorAlign = "start" | "end" | "center";
export type CssAnchorSide = "bottom" | "top" | "left" | "right";

export interface CssAnchorPlacement {
  /** Anchor-function values for the four insets ("auto" when unset). */
  insets: { top: string; right: string; bottom: string; left: string };
  /** @position-try fallback rule names, in the order they should be tried. */
  fallbacks: string[];
  /** Margin side facing the anchor; receives the configured offset. */
  marginSide: "top" | "bottom" | "left" | "right";
  /** Independent `translate` value for center alignments ("none" otherwise). */
  translate: string;
}

/**
 * Maps a logical placement to physical CSS anchor positioning (`anchor()`
 * insets + @position-try fallbacks). Start/end on the inline axis flip in
 * RTL, mirroring computeAnchoredPosition.
 */
export function getCssAnchorPlacement(
  placement: Placement,
  isRtl: boolean,
): CssAnchorPlacement {
  let side: CssAnchorSide;
  let align: CssAnchorAlign;

  const flipAlignForRtl = (value: CssAnchorAlign): CssAnchorAlign =>
    value === "center" || !isRtl ? value : value === "start" ? "end" : "start";

  switch (placement) {
    case "bottom-start":
      side = "bottom";
      align = flipAlignForRtl("start");
      break;
    case "bottom-end":
      side = "bottom";
      align = flipAlignForRtl("end");
      break;
    case "top-start":
      side = "top";
      align = flipAlignForRtl("start");
      break;
    case "top-end":
      side = "top";
      align = flipAlignForRtl("end");
      break;
    case "right-start":
      side = "right";
      align = "start";
      break;
    case "left-start":
      side = "left";
      align = "start";
      break;
    case "top":
      side = "top";
      align = "center";
      break;
    case "left":
      side = "left";
      align = "center";
      break;
    case "right":
      side = "right";
      align = "center";
      break;
    default:
      side = "bottom";
      align = "center";
      break;
  }

  const insets: CssAnchorPlacement["insets"] = {
    top: "auto",
    right: "auto",
    bottom: "auto",
    left: "auto",
  };

  if (side === "bottom" || side === "top") {
    if (side === "bottom") {
      insets.top = "anchor(bottom)";
    } else {
      insets.bottom = "anchor(top)";
    }
    if (align === "start") {
      insets.left = "anchor(left)";
    } else if (align === "end") {
      insets.right = "anchor(right)";
    } else {
      insets.left = "anchor(center)";
    }
  } else {
    if (side === "right") {
      insets.left = "anchor(right)";
    } else {
      insets.right = "anchor(left)";
    }
    if (align === "start") {
      insets.top = "anchor(top)";
    } else if (align === "end") {
      insets.bottom = "anchor(bottom)";
    } else {
      insets.top = "anchor(center)";
    }
  }

  const flipSide: CssAnchorSide =
    side === "bottom"
      ? "top"
      : side === "top"
        ? "bottom"
        : side === "right"
          ? "left"
          : "right";
  const flipAlign: CssAnchorAlign =
    align === "start" ? "end" : align === "end" ? "start" : "center";
  const fallbacks =
    align === "center"
      ? [`--mf-${side}-start`, `--mf-${side}-end`, `--mf-${flipSide}-center`]
      : [
          `--mf-${side}-${flipAlign}`,
          `--mf-${flipSide}-${align}`,
          `--mf-${flipSide}-${flipAlign}`,
        ];

  return {
    insets,
    fallbacks,
    marginSide:
      side === "bottom"
        ? "top"
        : side === "top"
          ? "bottom"
          : side === "right"
            ? "left"
            : "right",
    translate:
      align === "center"
        ? side === "bottom" || side === "top"
          ? "-50% 0"
          : "0 -50%"
        : "none",
  };
}

export function computeAnchoredPosition(args: {
  anchorEl: HTMLElement;
  /** Pre-measured anchor rect, so callers that already read it don't force a second layout read. */
  anchorRect?: DOMRect;
  placement: Placement;
  offset: number;
  panelWidth: number;
  panelHeight?: number;
  viewportPadding?: ViewportPadding;
  maxHeight?: number;
}): FixedPos {
  const {
    anchorEl,
    anchorRect,
    placement,
    offset,
    panelWidth,
    panelHeight,
    viewportPadding = 8,
  } = args;

  const a = anchorRect ?? anchorEl.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // Direction only matters for start/end placements; physical placements
  // skip the computed-style read entirely.
  const isRtl = needsDirection(placement) ? isAnchorRtl(anchorEl) : false;

  let left = 0;
  let top = 0;

  // "start"/"end" placements follow the writing direction; left/right stay
  // physical because their names are physical.
  const startLeft = isRtl ? a.right - panelWidth : a.left;
  const endLeft = isRtl ? a.left : a.right - panelWidth;

  const belowTop = a.bottom + offset;
  const aboveTop = a.top - offset - (panelHeight ?? 0);

  switch (placement) {
    case "bottom-start":
      left = startLeft;
      top = belowTop;
      break;
    case "bottom-end":
      left = endLeft;
      top = belowTop;
      break;
    case "top-start":
      left = startLeft;
      top = aboveTop;
      break;
    case "top-end":
      left = endLeft;
      top = aboveTop;
      break;
    case "right-start":
      left = a.right + offset;
      top = a.top;
      break;
    case "left-start":
      left = a.left - offset - panelWidth;
      top = a.top;
      break;
    case "top":
      left = a.left + a.width / 2 - panelWidth / 2;
      top = aboveTop;
      break;
    case "bottom":
      left = a.left + a.width / 2 - panelWidth / 2;
      top = belowTop;
      break;
    case "left":
      left = a.left - offset - panelWidth;
      top = a.top + a.height / 2 - (panelHeight ?? 0) / 2;
      break;
    case "right":
      left = a.right + offset;
      top = a.top + a.height / 2 - (panelHeight ?? 0) / 2;
      break;
  }

  const clampedLeft = clamp(
    left,
    viewportPadding,
    vw - viewportPadding - panelWidth,
  );

  const minTop = viewportPadding;
  const maxTop = panelHeight
    ? vh - viewportPadding - panelHeight
    : vh - viewportPadding - 40;

  const clampedTop = clamp(top, minTop, Math.max(minTop, maxTop));

  // Fractional coordinates are preserved: rounding to integers made slow
  // (sub-pixel per frame) scrolling step in visible 1px jumps.
  return { top: clampedTop, left: clampedLeft };
}
