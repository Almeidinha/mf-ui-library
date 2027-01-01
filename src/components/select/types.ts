import { FC } from "@helpers";
import { IconListMajor, IconNames } from "components/icon/icon-list";
import { Placement } from "helpers/portal-position";
import React, { CSSProperties, HTMLAttributes, RefObject } from "react";

type SelectIconType = (typeof IconListMajor)[IconNames];

export interface IOption<T> {
  value: T;
  disabled?: boolean;
  label: string;
  [key: string]: unknown;
  options?: IOption<T>[];
  isParent?: boolean;
  isExpanded?: boolean;
  icon?: React.ReactNode;
  helperText?: string;
}

export type LabelComponentProps<T> = {
  value: T;
  active: boolean;
  type: "value-single" | "value-multi" | "option";
  label: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  [key: string]: unknown;
};

export type SelectLabelComponent<T> = FC<LabelComponentProps<T>>;
export type SelectMenuComponent<T> = FC<MenuComponentProps<T>>;

interface SelectCommonProps<T> {
  className?: string;
  id?: string;
  style?: CSSProperties;
  options?: IOption<T>[];
  placeholder?: string;
  emptyText?: string;
  clearable?: boolean;
  searchable?: boolean;
  searchDebounce?: number;
  iconPosition?: "left" | "right";
  disabled?: boolean;
  invalid?: boolean;
  /**
   * Validation message rendered below the control. Implies `invalid`
   * and wires aria-invalid/aria-describedby/aria-errormessage.
   * Prefer this over `errors` for a single message.
   */
  errorText?: string;
  errors?: { message: string }[];
  rowHeight?: number;
  menuHeight?: number;
  /**
   * Preferred vertical position of the menu. "auto" opens below and
   * flips above when there is no room below (portaled menus flip via
   * AnchoredLayer fallbacks; inline menus flip by measured space).
   */
  menuPosition?: "top" | "bottom" | "auto";
  menuTitle?: string;
  label?: string;
  labelPosition?: "top" | "side";
  labelComponent?: SelectLabelComponent<T>;
  menuComponent?: SelectMenuComponent<T>;
  maxLength?: number;
  multiLevel?: boolean;

  /**
   * When false (default), the menu is portaled to document.body (or
   * portalContainer), escaping overflow clipping and enabling CSS-anchor
   * following/flipping. Set true to render the menu inline.
   */
  disablePortal?: boolean;
  portalContainer?: HTMLElement;
  portalPlacement?: Placement;
  portalOffset?: number;
  viewportPadding?: number;
  matchAnchorWidth?: boolean;
  loading?: boolean;

  filterBehavior?: (this: void, search: string, option: IOption<T>) => boolean;
  getOptionKey?: (this: void, value: T) => string;
  onSearch?(this: void, value: string): void;
  onOpen?: (this: void) => void;
  onClose?: (this: void) => void;
  onInputChange?: (this: void, value: string) => void;

  customIcon?: SelectIconType;

  ariaLabel?: string;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
}

type SelectSingleProps<T> = SelectCommonProps<T> & {
  multi?: false | undefined;
  value?: T;
  onChange?(this: void, value: T | undefined, option?: IOption<T>): void;
};

type SelectMultiProps<T> = SelectCommonProps<T> & {
  multi: true;
  value?: T[];
  onChange?(this: void, value: T[], option?: IOption<T>): void;
};

export type ISelectProps<T> = SelectSingleProps<T> | SelectMultiProps<T>;

export type IValueProps<T> = {
  options?: IOption<T>[];
  value: T | T[] | undefined;
  placeholder?: string;
  clearable?: boolean;
  searchable?: boolean;
  iconPosition?: "left" | "right";

  labelComponent?: SelectLabelComponent<T>;

  disabled?: boolean;
  invalid?: boolean;
  /** Single validation message (see SelectCommonProps.errorText). */
  errorText?: string;
  errors?: { message: string }[];
  search?: string;
  open: boolean;
  focused?: boolean;
  multi?: boolean;
  multiLevel?: boolean;
  loading?: boolean;
  labelId?: string;

  label?: string;
  labelPosition?: "top" | "side";
  maxLength?: number;

  onClear(this: void): void;
  onClick(this: void): void;
  onSearch(this: void, search: string): void;
  onSearchFocus(this: void): void;
  onSearchBlur(this: void): void;

  getOptionKey?: (value: T) => string;
  onInputChange?(this: void, value: string): void;
  onOptionRemove: (value: T) => void;

  customIcon?: SelectIconType;
  listboxId: string;
  activeOptionId?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
};

export interface IMenuContainerProps extends HTMLAttributes<HTMLDivElement> {
  className?: string;
  menuTop?: number;
  menuHeight?: RectSize;
  /**
   * Preferred vertical position of the menu. "auto" opens below and
   * flips above when there is no room below (portaled menus flip via
   * AnchoredLayer fallbacks; inline menus flip by measured space).
   */
  menuPosition?: "top" | "bottom" | "auto";
  invalid?: boolean;
  labelPosition?: string;
  label?: string;
  children?: React.ReactNode;
  disableInlinePosition?: boolean;
  /** Measured CSS top offset for inline placement; overrides topPosition. */
  inlineTop?: string;
  onRef?(el: HTMLDivElement | undefined): void;
  onClick?(this: void, el: React.MouseEvent<HTMLDivElement>): void;
  listboxId?: string;
  multi?: boolean;
}

export type MenuPortalProps = {
  disablePortal?: boolean;
  portalContainer?: HTMLElement;
  anchorRef?: RefObject<HTMLElement | null>;
  portalPlacement?: Placement;
  portalOffset?: number;
  viewportPadding?: number;
  matchAnchorWidth?: boolean;
};

type RectSize = number | "auto";

export interface IValueComponentSingleProps<T> {
  className?: string;
  option: IOption<T>;
  labelComponent?: SelectLabelComponent<T>;
}

export interface IValueComponentMultiProps<T> {
  className?: string;
  option: IOption<T>;
  labelComponent?: SelectLabelComponent<T>;
  options: IOption<T>[];
  onRemove(this: void, value: T): void;
}

export interface ItemData<T> {
  options: IOption<T>[];
  value: T[];
  activeKeys: Set<string>;
  multi?: boolean;
  selectedIndex?: number;
  rowHeight?: number;
  search?: string;
  labelComponent?: SelectLabelComponent<T>;
  listboxId?: string;

  getOptionKey: (value: T) => string;
  onSelect: (value: T, option: IOption<T>) => void;
  onExpand?: (option: IOption<T>) => void;
  onReturn?: () => void;
}

export type MenuComponentProps<T> = {
  options?: IOption<T>[];
  value?: T | T[];

  labelComponent?: SelectLabelComponent<T>;
  menuComponent?: SelectMenuComponent<T>;
  emptyText?: string;

  multi?: boolean;
  rowHeight?: number;
  menuHeight?: number;
  /**
   * Preferred vertical position of the menu. "auto" opens below and
   * flips above when there is no room below (portaled menus flip via
   * AnchoredLayer fallbacks; inline menus flip by measured space).
   */
  menuPosition?: "top" | "bottom" | "auto";

  invalid?: boolean;
  selectedIndex?: number;
  open: boolean;
  search?: string;

  labelPosition?: string;
  label?: string;
  menuTitle?: string;
  multiLevel?: boolean;
  className?: string;

  disablePortal?: boolean;
  portalContainer?: HTMLElement;
  anchorRef?: RefObject<HTMLElement | null>;
  portalPlacement?: Placement;
  portalOffset?: number;
  viewportPadding?: number;
  matchAnchorWidth?: boolean;

  getOptionKey: (value: T) => string;
  onSelect(this: void, value: T | T[] | undefined, option?: IOption<T>): void;
  onExpand?(this: void, option: IOption<T>): void;
  onReturn?(this: void): void;
  listboxId?: string;
};

export interface IPosition {
  /**
   * Preferred vertical position of the menu. "auto" opens below and
   * flips above when there is no room below (portaled menus flip via
   * AnchoredLayer fallbacks; inline menus flip by measured space).
   */
  menuPosition?: "top" | "bottom" | "auto";
  menuHeight?: RectSize;
  label?: string;
  labelPosition?: string;
}

export interface IMenuRowProps<T> {
  index: number;
  data: ItemData<T>;
  style?: CSSProperties;
}

export type OptionItemState = "default" | "active" | "selected";

export const DEFAULT_ROW_HEIGHT = 42;
export const DEFAULT_MENU_HEIGHT = 190;
export const DEFAULT_EMPTY_TEXT = "No results found";
export const DEFAULT_PLACEHOLDER = "Select Something";

export const menuPositionType = {
  TOP: "top",
  BOTTOM: "bottom",
  AUTO: "auto",
} as const;
export type menuPositionType =
  (typeof menuPositionType)[keyof typeof menuPositionType];

export const labelPositionType = {
  TOP: "top",
  SIDE: "side",
} as const;
export type labelPositionType =
  (typeof labelPositionType)[keyof typeof labelPositionType];

export const iconPositionType = {
  LEFT: "left",
  RIGHT: "right",
} as const;
export type iconPositionType =
  (typeof iconPositionType)[keyof typeof iconPositionType];
