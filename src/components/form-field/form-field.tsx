import { TextColors } from "foundation/colors";
import { PropsWithChildren } from "helpers/generic-types";
import { cloneElement, isValidElement, ReactElement, useId } from "react";
import { styled } from "styled-components";

const FieldRoot = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
`;

const FieldLabel = styled.label`
  font-size: 13px;
  font-weight: 600;
  color: ${TextColors.Default};
  display: inline-flex;
  gap: 2px;
`;

const RequiredMark = styled.span`
  color: ${TextColors.Critical};
`;

const FieldDescription = styled.span`
  font-size: 12px;
  color: ${TextColors.Muted};
`;

const FieldError = styled.span`
  font-size: 12px;
  color: ${TextColors.Critical};
`;

const ControlWrapper = styled.div`
  & input,
  & textarea,
  & select {
    width: 100%;
  }
`;

type FormChildProps = {
  id?: string;
  disabled?: boolean;
  required?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  "aria-errormessage"?: string;
};

export type FormFieldProps = PropsWithChildren<{
  label?: string;
  description?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
}>;

/**
 * Wraps a single form control and connects its label, description and error
 * message through id/aria attributes. Works with any control that forwards
 * `id`, `disabled`, `required` and `aria-*` props - including `InputField`,
 * `TextArea`, `Select`, `Checkbox` and react-hook-form's `register()` output.
 */
export function FormField({
  label,
  description,
  error,
  required = false,
  disabled = false,
  id,
  className,
  children,
}: FormFieldProps) {
  const generatedId = useId();
  const controlId = id ?? `field-${generatedId}`;
  const descriptionId =
    description !== undefined ? `${controlId}-description` : undefined;
  const errorId = error !== undefined ? `${controlId}-error` : undefined;
  const describedBy =
    [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  const child = isValidElement<FormChildProps>(children) ? children : null;

  const control = child
    ? cloneElement(child as ReactElement<FormChildProps>, {
        id: child.props.id ?? controlId,
        disabled: child.props.disabled ?? disabled,
        required: child.props.required ?? required,
        "aria-describedby":
          [child.props["aria-describedby"], describedBy]
            .filter(Boolean)
            .join(" ") || undefined,
        "aria-invalid":
          error !== undefined ? true : child.props["aria-invalid"],
        "aria-errormessage": errorId,
      })
    : children;

  return (
    <FieldRoot className={className}>
      {label !== undefined && (
        <FieldLabel htmlFor={child?.props.id ?? controlId}>
          {label}
          {required && <RequiredMark aria-hidden="true">*</RequiredMark>}
        </FieldLabel>
      )}

      <ControlWrapper>{control}</ControlWrapper>

      {description !== undefined && (
        <FieldDescription id={descriptionId}>{description}</FieldDescription>
      )}

      {error !== undefined && (
        <FieldError id={errorId} role="alert">
          {error}
        </FieldError>
      )}
    </FieldRoot>
  );
}
