/**
 * Global stacking layers. Component-local z-index values (table headers,
 * sliders, scrollbars) intentionally stay local to their component.
 *
 * The numbers preserve the values used before this scale existed. Normalizing
 * them into a tighter scale is a visual-QA task for a future major release.
 */
export const ZIndex = {
  /** Inline dropdowns such as select menus. */
  dropdown: 999,
  /** Tooltips and other non-interactive hints. */
  tooltip: 1000,
  /** Portalled layers: drawers, popovers and menus anchored outside their parent. */
  overlay: 1300,
  /** Nested navigation menus. */
  menu: 9999,
  /** Modal dialogs. */
  modal: 20000,
  /** Popovers rendered from inside a modal dialog. */
  dialogPopover: 20001,
  /** Toasts always sit above everything else. */
  toast: 44000,
} as const;
