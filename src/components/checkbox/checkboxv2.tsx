import { useMergedRefs } from "hooks";
import React, { forwardRef, useRef } from "react";

import { useCheckboxIndeterminate } from "./checkbox.shared";
import { StyledCheckbox } from "./checkbox.styles";
import { CheckedState, useCheckbox } from "./useCheckbox";

export type CheckboxProps<T extends boolean = false> = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "checked" | "defaultChecked" | "onChange"
> & {
  error?: boolean;
  indeterminate?: T;
  checked?: CheckedState<T>;
  defaultChecked?: CheckedState<T>;
  onChange?: (next: CheckedState<T>) => void;
};

type CheckboxComponent = {
  <T extends boolean = false>(
    props: CheckboxProps<T> & React.RefAttributes<HTMLInputElement>,
  ): React.ReactElement | null;
  displayName?: string;
};

const CheckboxImpl = <T extends boolean = false>(
  props: CheckboxProps<T>,
  forwardedRef: React.Ref<HTMLInputElement>,
) => {
  const {
    error,
    indeterminate,
    checked: controlledChecked,
    defaultChecked,
    disabled,
    onChange,
    ...rest
  } = props;
  const internalRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(internalRef, forwardedRef);
  const isThreeState = indeterminate === true;

  const { checked, toggle } = useCheckbox<T>({
    controlled: isThreeState
      ? Object.prototype.hasOwnProperty.call(props, "checked")
      : controlledChecked !== undefined,
    indeterminate,
    checked: controlledChecked,
    defaultChecked,
    disabled,
    onChange,
  });

  // Set DOM indeterminate flag only when 3-state is enabled and checked is undefined
  useCheckboxIndeterminate(internalRef, isThreeState, checked);

  return (
    <StyledCheckbox
      {...rest}
      ref={mergedRef}
      type="checkbox"
      checked={checked === true}
      disabled={disabled}
      aria-checked={
        isThreeState && checked === undefined
          ? "mixed"
          : checked
            ? "true"
            : "false"
      }
      $error={error}
      onChange={toggle}
    />
  );
};

export const Checkbox = forwardRef(CheckboxImpl) as CheckboxComponent;

Checkbox.displayName = "Checkbox";
