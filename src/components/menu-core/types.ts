import { FC } from "helpers/generic-types";
import { ReactNode } from "react";

/**
 * Structural option shape shared by Select, Menu and SimpleMenu.
 * `IOption` from the Select types is assignable to it.
 */
export type MenuOptionData<T> = {
  value: T;
  label: string;
  disabled?: boolean;
  icon?: ReactNode;
  options?: MenuOptionData<T>[];
  isParent?: boolean;
  helperText?: string;
  [key: string]: unknown;
};

export type MenuLabelProps<T> = {
  value: T;
  active: boolean;
  type: "value-single" | "value-multi" | "option";
  label: string;
  disabled?: boolean;
  icon?: ReactNode;
  [key: string]: unknown;
};

export type MenuLabelComponent<T> = FC<MenuLabelProps<T>>;

export type MenuOptionState = "default" | "active" | "selected";
