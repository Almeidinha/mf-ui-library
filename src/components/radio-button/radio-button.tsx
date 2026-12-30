import { ErrorMessage } from "components/molecules/error-message";
import {
  Actions,
  Borders,
  Focus,
  Interactive,
  Surface,
} from "foundation/colors";
import { Motion, transition } from "foundation/motion";
import { Radii } from "foundation/radii";
import { Margin, Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { is } from "helpers/safe-navigation";
import { forwardRef, InputHTMLAttributes, ReactNode, useId } from "react";
import { styled } from "styled-components";

const Radio = styled.input<{ $error?: boolean }>`
  -webkit-appearance: none;
  appearance: none;
  position: relative;
  margin: ${Margin.none};
  width: 32px;
  height: 32px;
  /* Fixed-size control: never shrink as a flex item. */
  flex: none;
  border: 0;
  background: transparent;
  cursor: pointer;
  display: grid;
  place-items: center;

  /* 22px visual inside a 32px touch target */
  &::before {
    content: "";
    position: absolute;
    inset: 5px;
    box-sizing: border-box;
    border: 2px solid
      ${({ $error }) =>
        $error ? Borders.Critical.Default : Borders.Default.Dark};
    background: ${({ $error }) =>
      $error ? Surface.Critical.Muted : "transparent"};
    border-radius: ${Radii.circle};
    transition: ${transition(
      ["border-color", "background-color", "box-shadow"],
      { duration: Motion.duration.fast },
    )};
  }

  /* Inner dot */
  &::after {
    content: "";
    position: relative;
    display: block;
    width: 0.75em;
    height: 0.75em;
    border-radius: ${Radii.circle};
    background-color: transparent;
    transition: ${transition("background-color", {
      duration: Motion.duration.fast,
    })};
  }

  &:hover::before {
    border-color: ${({ $error }) =>
      $error ? Borders.Critical.Default : Focus.Default};
  }

  /* Selected: filled circle in the primary colour with a white dot,
     mirroring Checkbox (solid Interactive blue) and the error state
     below. The previous pale BLUE[200] border token was ~1.4:1 against
     white and read as nearly disabled. */
  &:checked::before {
    border-color: ${({ $error }) =>
      $error ? Actions.Critical.Default : Interactive.Default.Default};
    background: ${({ $error }) =>
      $error ? Actions.Critical.Default : Interactive.Default.Default};
  }

  &:checked::after {
    background-color: ${Surface.Default.Default};
  }

  &:checked:hover::before {
    background-color: ${({ $error }) =>
      $error ? Actions.Critical.Default : Interactive.Default.Hover};
    border-color: ${({ $error }) =>
      $error ? Actions.Critical.Default : Interactive.Default.Hover};
  }

  &:focus {
    outline: none;
  }

  &:focus-visible::before {
    outline: 2px solid
      ${({ $error }) => ($error ? Focus.Critical : Focus.Default)};
    outline-offset: 2px;
  }

  &:disabled {
    cursor: not-allowed;
  }

  &:disabled::before {
    border-color: ${Borders.Default.Default};
    background-color: ${Surface.Default.Default};
  }

  &:disabled:hover::before {
    border-color: ${Borders.Default.Default};
  }

  &:disabled::after {
    background-color: transparent;
  }

  &:disabled:checked::after {
    background-color: ${Borders.Default.Default};
  }
`;

const Label = styled.label<{ $disabled: boolean }>`
  ${TypographyStyles.Label}
  padding: ${Padding.xxs} ${Padding.none};
  display: inline-flex;
  align-items: center;
  width: fit-content;
  cursor: ${(props) => (props.$disabled ? "not-allowed" : "pointer")};
  opacity: ${(props) => (props.$disabled ? 0.6 : 1)};
`;

const LabelText = styled.span`
  margin-inline-start: ${Margin.xs};
`;

const ErrorWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: ${Padding.xxs};
  width: fit-content;
  max-width: 100%;
`;

export type RadioButtonProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  label: string | ReactNode;
  /** Applies error styling to the radio control. */
  error?: boolean;
  /** Validation message rendered below the radio. Implies `error`. */
  errorText?: string;
};

export const RadioButton = forwardRef<HTMLInputElement, RadioButtonProps>(
  function RadioButton(
    {
      className,
      label,
      error,
      errorText,
      disabled,
      onChange,
      checked,
      id,
      ...htmlProps
    },
    ref,
  ) {
    const generatedId = useId();
    const radioId = id ?? generatedId;
    const hasErrorText = errorText !== undefined && errorText !== "";
    const resolvedError = Boolean(error) || hasErrorText;
    const errorId = `${radioId}-error`;
    const describedBy =
      [htmlProps["aria-describedby"], hasErrorText ? errorId : undefined]
        .filter(Boolean)
        .join(" ") || undefined;

    const control = (
      <Label htmlFor={radioId} $disabled={is(disabled)} className={className}>
        <Radio
          ref={ref}
          type="radio"
          disabled={disabled}
          onChange={onChange}
          checked={checked}
          {...htmlProps}
          id={radioId}
          $error={resolvedError}
          aria-invalid={resolvedError ? true : htmlProps["aria-invalid"]}
          aria-describedby={describedBy}
          aria-errormessage={
            hasErrorText ? errorId : htmlProps["aria-errormessage"]
          }
        />
        <LabelText>{label}</LabelText>
      </Label>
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
  },
);
