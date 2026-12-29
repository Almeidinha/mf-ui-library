import { ZIndex } from "foundation/z-index";
import {
  computeAnchoredPosition,
  FixedPos,
  getCssAnchorPlacement,
  isAnchorRtl,
  needsDirection,
  Placement,
} from "helpers/portal-position";
import { DialogFocusContext } from "hooks/useDialogFocus";
import { useRepositionOnScroll } from "hooks/useRepositionOnScroll";
import {
  CSSProperties,
  ReactNode,
  RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
} from "react";
import { createPortal } from "react-dom";

type AnchoredLayerProps = {
  open: boolean;
  disablePortal?: boolean;
  /**
   * When `disablePortal` is true, still apply the computed fixed
   * positioning to the inline wrapper. For consumers whose panel does not
   * position itself (e.g. ContextMenu); leave off for self-positioning
   * panels (e.g. Combobox).
   */
  inlineFixed?: boolean;
  portalContainer?: HTMLElement;
  anchorRef?: RefObject<HTMLElement | null>;
  placement: Placement;
  offset: number;
  viewportPadding?: number;
  matchAnchorWidth?: boolean;
  zIndex?: number;
  children: ReactNode;
};

type PortalLayout = FixedPos & {
  width?: number;
  /** Anchor center has left the viewport: keep the panel hidden (and
   * non-interactive) instead of floating detached at the clamped edge. */
  hidden?: boolean;
};

/**
 * Nearest ancestor that becomes the containing block for fixed-position
 * descendants (transform/filter/perspective/will-change/contain), or null
 * when fixed positioning is relative to the viewport. Also reports the
 * ancestor's scale from its transform matrix, when parseable.
 */
function getFixedContainingBlock(el: HTMLElement): {
  element: HTMLElement;
  scaleX: number;
  scaleY: number;
} | null {
  let node = el.parentElement;

  while (node) {
    const style = window.getComputedStyle(node);
    const containTokens = style.contain.split(/\s+/);

    if (
      style.transform !== "none" ||
      style.perspective !== "none" ||
      style.filter !== "none" ||
      style.backdropFilter !== "none" ||
      /(transform|filter|perspective)/.test(style.willChange) ||
      containTokens.some((token) =>
        ["paint", "layout", "strict", "content"].includes(token),
      )
    ) {
      let scaleX = 1;
      let scaleY = 1;
      const matrix = /matrix(?:3d)?\(([^)]+)\)/.exec(style.transform);

      if (matrix) {
        const values = matrix[1].split(",").map((value) => parseFloat(value));
        if (values.length === 6) {
          // matrix(a, b, c, d, e, f): scaleY is d (index 3)
          scaleX = values[0];
          scaleY = values[3];
        } else if (values.length === 16) {
          // matrix3d is column-major: scaleY (m22) is index 5
          scaleX = values[0];
          scaleY = values[5];
        }
      }

      return { element: node, scaleX, scaleY };
    }

    node = node.parentElement;
  }

  return null;
}

// Flip/alignment fallbacks for CSS anchor positioning. Margins read the
// per-instance --mf-offset custom property (set alongside the insets).
const ANCHOR_TRY_CSS = [
  "--mf-bottom-start { top: anchor(bottom); bottom: auto; left: anchor(left); right: auto; margin-top: var(--mf-offset, 4px); margin-right: 0; margin-bottom: 0; margin-left: 0; translate: none; }",
  "--mf-bottom-end { top: anchor(bottom); bottom: auto; right: anchor(right); left: auto; margin-top: var(--mf-offset, 4px); margin-right: 0; margin-bottom: 0; margin-left: 0; translate: none; }",
  "--mf-bottom-center { top: anchor(bottom); bottom: auto; left: anchor(center); right: auto; margin-top: var(--mf-offset, 4px); margin-right: 0; margin-bottom: 0; margin-left: 0; translate: -50% 0; }",
  "--mf-top-start { bottom: anchor(top); top: auto; left: anchor(left); right: auto; margin-bottom: var(--mf-offset, 4px); margin-top: 0; margin-right: 0; margin-left: 0; translate: none; }",
  "--mf-top-end { bottom: anchor(top); top: auto; right: anchor(right); left: auto; margin-bottom: var(--mf-offset, 4px); margin-top: 0; margin-right: 0; margin-left: 0; translate: none; }",
  "--mf-top-center { bottom: anchor(top); top: auto; left: anchor(center); right: auto; margin-bottom: var(--mf-offset, 4px); margin-top: 0; margin-right: 0; margin-left: 0; translate: -50% 0; }",
  "--mf-right-start { left: anchor(right); right: auto; top: anchor(top); bottom: auto; margin-left: var(--mf-offset, 4px); margin-top: 0; margin-right: 0; margin-bottom: 0; translate: none; }",
  "--mf-right-end { left: anchor(right); right: auto; bottom: anchor(bottom); top: auto; margin-left: var(--mf-offset, 4px); margin-top: 0; margin-right: 0; margin-bottom: 0; translate: none; }",
  "--mf-right-center { left: anchor(right); right: auto; top: anchor(center); bottom: auto; margin-left: var(--mf-offset, 4px); margin-top: 0; margin-right: 0; margin-bottom: 0; translate: 0 -50%; }",
  "--mf-left-start { right: anchor(left); left: auto; top: anchor(top); bottom: auto; margin-right: var(--mf-offset, 4px); margin-top: 0; margin-bottom: 0; margin-left: 0; translate: none; }",
  "--mf-left-end { right: anchor(left); left: auto; bottom: anchor(bottom); top: auto; margin-right: var(--mf-offset, 4px); margin-top: 0; margin-bottom: 0; margin-left: 0; translate: none; }",
  "--mf-left-center { right: anchor(left); left: auto; top: anchor(center); bottom: auto; margin-right: var(--mf-offset, 4px); margin-top: 0; margin-bottom: 0; margin-left: 0; translate: 0 -50%; }",
]
  .map((rule) => `@position-try ${rule}`)
  .join("\n");

let cachedCssAnchorSupport: boolean | undefined;

export function supportsCssAnchorPositioning(): boolean {
  if (cachedCssAnchorSupport === undefined) {
    cachedCssAnchorSupport =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("position-anchor: --mf-x") &&
      CSS.supports("top: anchor(bottom)") &&
      CSS.supports("position-try-fallbacks: --mf-x");
  }
  return cachedCssAnchorSupport;
}

let anchorTryStylesInjected = false;

export function ensureAnchorTryStyles() {
  if (anchorTryStylesInjected || typeof document === "undefined") {
    return;
  }
  const styleEl = document.createElement("style");
  styleEl.dataset.mfAnchorTry = "true";
  styleEl.textContent = ANCHOR_TRY_CSS;
  document.head.appendChild(styleEl);
  anchorTryStylesInjected = true;
}

/** Append a name to the element's inline anchor-name list (other layers/consumers may share the anchor). */
export function addAnchorName(el: HTMLElement, name: string) {
  const parts = el.style
    .getPropertyValue("anchor-name")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (!parts.includes(name)) {
    parts.push(name);
  }
  el.style.setProperty("anchor-name", parts.join(", "));
}

export function removeAnchorName(el: HTMLElement, name: string) {
  const parts = el.style
    .getPropertyValue("anchor-name")
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part && part !== name);
  if (parts.length > 0) {
    el.style.setProperty("anchor-name", parts.join(", "));
  } else {
    el.style.removeProperty("anchor-name");
  }
}

/**
 * Renders children in a fixed-position layer anchored to `anchorRef`.
 * Keeps the layer inside the viewport and, when portalled, outside any
 * `overflow: hidden` ancestor. Dialog-aware: layers opened from inside a
 * dialog stack above it and stay part of its focus management.
 */
export function AnchoredLayer({
  open,
  disablePortal = true,
  inlineFixed = false,
  portalContainer,
  anchorRef,
  placement,
  offset,
  viewportPadding = 8,
  matchAnchorWidth = true,
  zIndex,
  children,
}: AnchoredLayerProps) {
  const dialogId = useContext(DialogFocusContext);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const positioningEnabled = !disablePortal || inlineFixed;
  const anchorName = `--mf-anchor-${useId().replace(/[^A-Za-z0-9_-]/g, "")}`;
  // CSS anchor positioning lets the browser follow the anchor during
  // scroll natively (no JS per frame); fall back to the measured JS path
  // where unsupported.
  const cssAnchorEnabled = positioningEnabled && supportsCssAnchorPositioning();
  const anchorNameTargetRef = useRef<HTMLElement | null>(null);
  const visibilityObserverRef = useRef<IntersectionObserver | null>(null);

  // Layout lives in a ref and is written straight to the panel DOM node
  // (see updatePosition). Keeping it out of React state means scroll-driven
  // repositioning never schedules a render: the write lands in the same
  // animation frame that scheduled it, before paint, instead of trailing
  // the anchor by a frame of render+commit latency. Accordingly the style
  // prop below omits transform/width so React commits never overwrite the
  // imperative writes; the layout effect still positions the panel before
  // first paint. Positioning uses transform (from a 0,0 origin) rather than
  // top/left so following the anchor during scroll is compositor-only and
  // never re-lays-out the panel.
  const layoutRef = useRef<PortalLayout>({
    top: viewportPadding,
    left: viewportPadding,
    width: undefined,
  });

  const applyLayout = useCallback((next: PortalLayout) => {
    const panelEl = panelRef.current;
    if (!panelEl) {
      return;
    }
    // Clear any CSS-anchor positioning so the JS transform owns the panel.
    panelEl.style.removeProperty("position-anchor");
    panelEl.style.removeProperty("position-try-fallbacks");
    panelEl.style.removeProperty("translate");
    panelEl.style.removeProperty("--mf-offset");
    panelEl.style.marginTop = "";
    panelEl.style.marginRight = "";
    panelEl.style.marginBottom = "";
    panelEl.style.marginLeft = "";
    panelEl.style.transform = `translate3d(${next.left}px, ${next.top}px, 0)`;
    panelEl.style.width =
      typeof next.width === "number" ? `${next.width}px` : "";
    panelEl.style.visibility = next.hidden ? "hidden" : "";
  }, []);

  const syncCssAnchor = useCallback(() => {
    if (!open || !cssAnchorEnabled) {
      return;
    }
    const panelEl = panelRef.current;
    if (!panelEl) {
      return;
    }

    const anchorEl = anchorRef?.current ?? null;
    if (!anchorEl) {
      if (anchorNameTargetRef.current) {
        removeAnchorName(anchorNameTargetRef.current, anchorName);
        anchorNameTargetRef.current = null;
      }
      visibilityObserverRef.current?.disconnect();
      applyLayout({
        top: viewportPadding,
        left: viewportPadding,
        width: undefined,
      });
      return;
    }

    ensureAnchorTryStyles();

    if (anchorNameTargetRef.current !== anchorEl) {
      if (anchorNameTargetRef.current) {
        removeAnchorName(anchorNameTargetRef.current, anchorName);
      }
      addAnchorName(anchorEl, anchorName);
      anchorNameTargetRef.current = anchorEl;

      visibilityObserverRef.current?.disconnect();
      if (typeof IntersectionObserver !== "undefined") {
        visibilityObserverRef.current ??= new IntersectionObserver(
          (entries) => {
            const panel = panelRef.current;
            if (!panel) {
              return;
            }
            for (const entry of entries) {
              panel.style.visibility = entry.isIntersecting ? "" : "hidden";
            }
          },
        );
        visibilityObserverRef.current.observe(anchorEl);
      }
    }

    const cssPlacement = getCssAnchorPlacement(
      placement,
      needsDirection(placement) ? isAnchorRtl(anchorEl) : false,
    );
    const style = panelEl.style;
    style.setProperty("--mf-offset", `${offset}px`);
    style.setProperty("position-anchor", anchorName);
    style.setProperty(
      "position-try-fallbacks",
      cssPlacement.fallbacks.join(", "),
    );
    style.setProperty("top", cssPlacement.insets.top);
    style.setProperty("right", cssPlacement.insets.right);
    style.setProperty("bottom", cssPlacement.insets.bottom);
    style.setProperty("left", cssPlacement.insets.left);
    style.setProperty(
      "margin-top",
      cssPlacement.marginSide === "top" ? `${offset}px` : "0px",
    );
    style.setProperty(
      "margin-right",
      cssPlacement.marginSide === "right" ? `${offset}px` : "0px",
    );
    style.setProperty(
      "margin-bottom",
      cssPlacement.marginSide === "bottom" ? `${offset}px` : "0px",
    );
    style.setProperty(
      "margin-left",
      cssPlacement.marginSide === "left" ? `${offset}px` : "0px",
    );
    style.setProperty("translate", cssPlacement.translate);
    style.setProperty("width", matchAnchorWidth ? "anchor-size(width)" : "");
    style.transform = "";
  }, [
    open,
    cssAnchorEnabled,
    anchorRef,
    anchorName,
    placement,
    offset,
    matchAnchorWidth,
    viewportPadding,
    applyLayout,
  ]);

  const setPanelRef = useCallback(
    (node: HTMLDivElement | null) => {
      panelRef.current = node;
      if (node && positioningEnabled) {
        if (cssAnchorEnabled) {
          syncCssAnchor();
        } else {
          applyLayout(layoutRef.current);
        }
      }
    },
    [applyLayout, positioningEnabled, cssAnchorEnabled, syncCssAnchor],
  );

  const updatePosition = useCallback(() => {
    if (!open || (disablePortal && !inlineFixed)) {
      return;
    }

    if (cssAnchorEnabled) {
      syncCssAnchor();
      return;
    }

    const anchorEl = anchorRef?.current ?? null;

    if (!anchorEl) {
      const fallback: PortalLayout = {
        top: viewportPadding,
        left: viewportPadding,
        width: undefined,
      };
      layoutRef.current = fallback;
      applyLayout(fallback);
      return;
    }

    const anchorRect = anchorEl.getBoundingClientRect();
    const anchorWidth = Math.round(anchorRect.width) || undefined;

    const panelEl = panelRef.current;
    const rect = panelEl?.getBoundingClientRect();

    const panelWidth = Math.round(rect?.width ?? 0) || anchorWidth || 1;

    const panelHeight = Math.round(rect?.height ?? 0) || undefined;

    const next = computeAnchoredPosition({
      anchorEl,
      anchorRect,
      placement,
      offset,
      panelWidth: matchAnchorWidth && anchorWidth ? anchorWidth : panelWidth,
      panelHeight,
      viewportPadding,
    });

    let { top, left } = next;

    // Inline-fixed wrappers live inside the anchor's tree: under a
    // transformed ancestor, fixed positioning is relative to that ancestor
    // rather than the viewport, so convert the viewport coordinates that
    // computeAnchoredPosition returns into containing-block coordinates.
    if (disablePortal && inlineFixed && panelEl) {
      const containingBlock = getFixedContainingBlock(panelEl);

      if (containingBlock) {
        const { element, scaleX, scaleY } = containingBlock;
        const cbRect = element.getBoundingClientRect();

        if (scaleX !== 0 && scaleY !== 0) {
          left = (left - cbRect.left) / scaleX - element.clientLeft;
          top = (top - cbRect.top) / scaleY - element.clientTop;
        }
      }
    }

    // Hide rather than clamp-float when the anchor's center has been
    // scrolled out of the viewport (center-based so zero-size anchors,
    // e.g. Menu's internal span or a virtual context-menu anchor, follow
    // the same rule, and partially-visible anchors still show).
    const centerX = anchorRect.left + anchorRect.width / 2;
    const centerY = anchorRect.top + anchorRect.height / 2;
    const hidden =
      typeof window !== "undefined" &&
      (centerX < 0 ||
        centerY < 0 ||
        centerX > window.innerWidth ||
        centerY > window.innerHeight);

    const nextLayout: PortalLayout = {
      top,
      left,
      width: matchAnchorWidth ? anchorWidth : undefined,
      hidden,
    };
    layoutRef.current = nextLayout;
    applyLayout(nextLayout);
  }, [
    open,
    disablePortal,
    inlineFixed,
    anchorRef,
    placement,
    offset,
    viewportPadding,
    matchAnchorWidth,
    applyLayout,
    cssAnchorEnabled,
    syncCssAnchor,
  ]);

  // Position synchronously in a layout effect so the first paint is already
  // at the computed coordinates instead of flashing at the initial
  // (viewportPadding, viewportPadding) layout for a frame or two. The
  // direct DOM write flushes before paint, so no stale position is shown.
  useLayoutEffect(() => {
    updatePosition();
  }, [updatePosition]);

  // Anchor elements can swap without ref/prop identities changing; in CSS
  // mode reconcile the anchor-name/observer after every commit (cheap
  // identity check, no measurement).
  useLayoutEffect(() => {
    if (cssAnchorEnabled && open) {
      syncCssAnchor();
    }
  });

  useEffect(() => {
    const target = anchorNameTargetRef.current;
    const observer = visibilityObserverRef.current;
    return () => {
      if (target) {
        removeAnchorName(target, anchorName);
      }
      observer?.disconnect();
    };
  }, [anchorName]);

  useRepositionOnScroll({
    // CSS anchor positioning follows scroll natively; the JS path is only
    // needed where anchor positioning is unsupported.
    enabled: open && positioningEnabled && !cssAnchorEnabled,
    onReposition: updatePosition,
    anchorRef,
    panelRef,
  });

  const portalStyle: CSSProperties | undefined = !positioningEnabled
    ? undefined
    : {
        position: "fixed",
        // 0,0 origin for imperative positioning (JS transform or CSS
        // anchor insets, both applied outside React's style diffing).
        top: 0,
        left: 0,
        // transform/width/visibility intentionally absent: owned imperatively.
        zIndex: zIndex ?? (dialogId ? ZIndex.dialogPopover : ZIndex.overlay),
        boxSizing: "border-box",
      };

  const content = (
    <div
      ref={setPanelRef}
      style={portalStyle}
      data-mf-dialog-owner={dialogId ?? undefined}
    >
      {children}
    </div>
  );

  if (disablePortal) {
    return content;
  }

  const target =
    portalContainer ?? (typeof document !== "undefined" ? document.body : null);

  if (!target) {
    return null;
  }

  return createPortal(content, target);
}
