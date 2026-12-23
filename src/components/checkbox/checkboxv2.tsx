import { Gap } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { useMergedRefs } from "hooks";
import React, { forwardRef, ReactNode, useRef } from "react";
import { styled } from "styled-components";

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
  /** Optional visible label. Clicking it toggles the checkbox. */
  label?: ReactNode;
  /** Where the label sits relative to the box. Defaults to "end". */
  labelPosition?: "start" | "end";
};

type CheckboxComponent = {
  <T extends boolean = false>(
    props: CheckboxProps<T> & React.RefAttributes<HTMLInputElement>,
  ): React.ReactElement | null;
  displayName?: string;
};

const LabelRoot = styled.label<{
  $disabled?: boolean;
}>`
  display: inline-flex;
  align-items: center;
  gap: ${Gap.xxs};
  cursor: ${({ $disabled }) => ($disabled ? "not-allowed" : "pointer")};
  opacity: ${({ $disabled }) => ($disabled ? 0.6 : 1)};
  width: fit-content;
`;

const LabelText = styled.span`
  ${TypographyStyles.Label};
  user-select: none;
`;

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
    label,
    labelPosition = "end",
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

  // Set the DOM indeterminate flag only for the three-state mode.
  useCheckboxIndeterminate(internalRef, isThreeState, checked);

  const input = (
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

  if (label === undefined) {
    return input;
  }

  return (
    <LabelRoot $disabled={disabled}>
      {labelPosition === "start" ? <LabelText>{label}</LabelText> : null}
      {input}
      {labelPosition === "end" ? <LabelText>{label}</LabelText> : null}
    </LabelRoot>
  );
};

export const Checkbox = forwardRef(CheckboxImpl) as CheckboxComponent;

Checkbox.displayName = "Checkbox";
