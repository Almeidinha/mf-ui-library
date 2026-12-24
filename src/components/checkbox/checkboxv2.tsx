import { ErrorMessage } from "components/molecules/error-message";
import { Gap } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { useMergedRefs } from "hooks";
import React, { forwardRef, ReactNode, useId, useRef } from "react";
import { styled } from "styled-components";

import { useCheckboxIndeterminate } from "./checkbox.shared";
import { StyledCheckbox } from "./checkbox.styles";
import { CheckedState, useCheckbox } from "./useCheckbox";

export type CheckboxProps<T extends boolean = false> = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "checked" | "defaultChecked" | "onChange"
> & {
  error?: boolean;
  /** Validation message rendered below the checkbox. Implies `error`. */
  errorText?: string;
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

const ErrorWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: ${Gap.xxs};
  width: fit-content;
  max-width: 100%;
`;

const CheckboxImpl = <T extends boolean = false>(
  props: CheckboxProps<T>,
  forwardedRef: React.Ref<HTMLInputElement>,
) => {
  const {
    id,
    error,
    errorText,
    indeterminate,
    checked: controlledChecked,
    defaultChecked,
    disabled,
    onChange,
    label,
    labelPosition = "end",
    ...rest
  } = props;
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hasErrorText = errorText !== undefined && errorText !== "";
  const resolvedError = Boolean(error) || hasErrorText;
  const errorId = `${inputId}-error`;
  const describedBy =
    [rest["aria-describedby"], hasErrorText ? errorId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;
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
      id={inputId}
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
      aria-invalid={resolvedError ? true : rest["aria-invalid"]}
      aria-describedby={describedBy}
      aria-errormessage={hasErrorText ? errorId : rest["aria-errormessage"]}
      $error={resolvedError}
      onChange={toggle}
    />
  );

  const control =
    label === undefined ? (
      input
    ) : (
      <LabelRoot $disabled={disabled}>
        {labelPosition === "start" ? <LabelText>{label}</LabelText> : null}
        {input}
        {labelPosition === "end" ? <LabelText>{label}</LabelText> : null}
      </LabelRoot>
    );

  if (!hasErrorText) {
    return control;
  }

  return (
    <ErrorWrapper>
      {control}
      <ErrorMessage id={errorId} message={errorText ?? ""} />
    </ErrorWrapper>
  );
};

export const Checkbox = forwardRef(CheckboxImpl) as CheckboxComponent;

Checkbox.displayName = "Checkbox";
