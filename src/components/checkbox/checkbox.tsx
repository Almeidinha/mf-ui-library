import { forwardRef, isDefined } from "@helpers";
import { useMergedRefs } from "hooks";
import React, { useCallback, useRef } from "react";
import { styled } from "styled-components";

import { nextCheckboxState, useCheckboxIndeterminate } from "./checkbox.shared";
import { StyledCheckbox as BaseCheckbox } from "./checkbox.styles";

const StyledCheckbox = styled(BaseCheckbox)`
  &:disabled::after {
    opacity: 0.7;
  }
`;

type BaseProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "checked" | "defaultChecked" | "onChange"
> & {
  error?: boolean;
};

export type CheckboxPropsTwoState = BaseProps & {
  indeterminate?: false | undefined;
  checked?: boolean;
  onChange?: (next: boolean) => void;
};

export type CheckboxPropsThreeState = BaseProps & {
  indeterminate: true;
  checked?: boolean | undefined;
  onChange?: (next: boolean | undefined) => void;
};

export type CheckboxProps = CheckboxPropsTwoState | CheckboxPropsThreeState;

function isThreeStateProps(
  props: CheckboxProps,
): props is CheckboxPropsThreeState {
  return props.indeterminate === true;
}

const CheckboxImpl = (
  { error, disabled, checked, ...rest }: CheckboxProps,
  forwardedRef: React.Ref<HTMLInputElement>,
) => {
  const internalRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(internalRef, forwardedRef);
  const isThreeState = isThreeStateProps(rest);

  useCheckboxIndeterminate(internalRef, isThreeState, checked);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (disabled || !isDefined(rest.onChange)) {
        return;
      }

      if (isThreeState) {
        rest.onChange(nextCheckboxState(checked));
      } else {
        rest.onChange(e.target.checked);
      }
    },
    [disabled, rest, isThreeState, checked],
  );

  const ariaChecked: React.AriaAttributes["aria-checked"] = isThreeState
    ? checked === undefined
      ? "mixed"
      : checked
        ? "true"
        : "false"
    : checked
      ? "true"
      : "false";

  return (
    <StyledCheckbox
      {...rest}
      ref={mergedRef}
      type="checkbox"
      checked={checked === true}
      disabled={disabled}
      aria-checked={ariaChecked}
      $error={error}
      onChange={handleChange}
    />
  );
};

/**
 * @deprecated Use `CheckboxV2` instead. See MIGRATION.md for the differences.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  CheckboxImpl,
);

Checkbox.displayName = "Checkbox";
