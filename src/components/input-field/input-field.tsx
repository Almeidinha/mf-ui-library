import { ErrorMessage } from "components/molecules/error-message";
import { labelPositionType } from "components/select/types";
import { Borders, Focus, Surface } from "foundation/colors";
import { Motion, transition } from "foundation/motion";
import { Radii } from "foundation/radii";
import { Margin, Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { forwardRef } from "helpers/generic-types";
import { If } from "helpers/nothing";
import { is, isDefined, isEmpty } from "helpers/safe-navigation";
import { getSlot, Slot } from "helpers/slots";
import { InputHTMLAttributes, useId } from "react";
import { css, styled } from "styled-components";

import { Flex } from "../layout";
import { LabeledInput } from "./components";

const InputBorder = styled(Flex).attrs({ justify: "space-between" })<{
  $invalid?: boolean;
  $disabled?: boolean;
}>`
  border: 1px solid
    ${({ $invalid }) =>
      is($invalid) ? Borders.Critical.Default : Borders.Default.Default};
  border-radius: ${Radii.md};
  box-sizing: border-box;
  padding: ${Padding.none} ${Padding.s};
  transition: ${transition(["border-color", "background-color"], {
    duration: Motion.duration.fast,
  })};

  user-select: none;
  outline-offset: -2px;

  &:focus-within {
    outline: 2px solid
      ${({ $invalid }) => (is($invalid) ? Focus.Critical : Focus.Default)};
  }
  ${({ $invalid, $disabled }) => {
    const background = is($invalid)
      ? Surface.Critical.Muted
      : is($disabled)
        ? Surface.Neutral.Muted
        : Surface.Default.Default;

    return css`
      background: ${background};

      /* Keep the field's intended background when the browser autofills:
         without this, Chrome/Safari paint their own grey/yellow fill over
         the transparent input. The inset shadow matches the border box. */
      & input:-webkit-autofill,
      & input:-webkit-autofill:hover,
      & input:-webkit-autofill:focus {
        -webkit-box-shadow: 0 0 0 1000px ${background} inset;
        -webkit-text-fill-color: inherit;
      }

      ${is($disabled) &&
      css`
        cursor: default;
        opacity: 0.75;
      `}
    `;
  }}
`;

const InputLayout = styled(Flex)`
  width: 100%;
  flex: 1 1 auto;
`;

export const HTMLInput = styled.input.withConfig({
  shouldForwardProp: (prop) => !["invalid"].includes(prop),
})`
  border: 0;
  background: transparent;
  outline: none;
  font: inherit;
  color: inherit;
  cursor: auto;
  padding: ${Padding.xxs} ${Padding.none};
  width: 100%;
  min-height: 32px;
  box-sizing: border-box;
  /* Native inputs have an intrinsic min width; allow them to shrink. */
  min-width: 0;

  /* Chrome, Safari, Edge, Opera */
  &[type="number"]::-webkit-inner-spin-button,
  &[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  /* Firefox */
  &[type="number"] {
    -moz-appearance: textfield;
  }

  ${TypographyStyles.Body}

  ::placeholder {
    ${TypographyStyles.SoftText}
  }
`;

// Spans, not the typography Label (which renders a <label>): these sit
// inside the InputFrame <label>, and nested labels are invalid/ambiguous.
const PrefixFrame = styled.span<{ subtle?: boolean; muted?: boolean }>`
  ${TypographyStyles.Label};
  margin-inline-end: ${Margin.xs};
  align-self: center;
`;

const SuffixFrame = styled.span<{ subtle?: boolean; muted?: boolean }>`
  ${TypographyStyles.Label};
  margin-inline-start: ${Margin.xs};
  align-self: center;
`;

class IconSlot extends Slot {}
class ControlsSlot extends Slot {}

export type InputFieldSlots = {
  Icon: typeof IconSlot;
  Controls: typeof ControlsSlot;
  Label: typeof LabeledInput;
};

export interface IInputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
  /** Validation message rendered below the input. Implies `invalid`. */
  errorText?: string;
  prefix?: string;
  suffix?: string;
  label?: string;
  labelPosition?: "top" | "side";
}

const InputFrame = styled.label.withConfig({
  shouldForwardProp: (prop) => !["label", "$labelPosition"].includes(prop),
})<{
  label?: string;
  $labelPosition?: "top" | "side";
}>`
  width: 100%;
  display: flex;
  flex-direction: column;
  padding: ${Padding.xxs} ${Padding.none};

  ${(props) => {
    const hasLabel = isDefined(props.label) && !isEmpty(props.label);

    if (hasLabel && props.$labelPosition === labelPositionType.TOP) {
      return `
        padding: ${Padding.xs} ${Padding.none} ${Padding.xxs} ${Padding.none};
      `;
    }

    if (hasLabel && props.$labelPosition === labelPositionType.SIDE) {
      return `
        flex-direction: row;
        align-items: center;
      `;
    }

    return "";
  }}
`;

const ControlsFrame = styled(Flex).attrs({ align: "center" })`
  margin-inline-start: ${Margin.s};
`;

const InputLabel = styled.span<{
  $labelPosition?: string;
  subtle?: boolean;
  muted?: boolean;
}>`
  ${TypographyStyles.Label};
  ${({ $labelPosition }) =>
    $labelPosition === labelPositionType.SIDE &&
    css`
      margin-inline-end: ${Padding.xs};
      flex: 0 0 auto;
    `}
`;

export const InputField = forwardRef<
  HTMLInputElement,
  IInputFieldProps,
  InputFieldSlots
>((props: IInputFieldProps, ref) => {
  const {
    children,
    prefix,
    suffix,
    label,
    className,
    style,
    errorText,
    labelPosition = labelPositionType.TOP,
    ...inputProps
  } = props;

  const generatedId = useId();
  const inputId = props.id ?? props.name ?? generatedId;
  const hasErrorText = isDefined(errorText) && !isEmpty(errorText);
  const resolvedInvalid = Boolean(props.invalid) || hasErrorText;
  const errorId = `${inputId}-error`;
  const describedBy =
    [inputProps["aria-describedby"], hasErrorText ? errorId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;

  const icon = getSlot(IconSlot, children);
  const controls = getSlot(ControlsSlot, children);
  const required = is(props.required) ? "*" : "";
  const hasLabel = isDefined(label) && !isEmpty(label);

  return (
    <>
      <InputBorder
        $invalid={resolvedInvalid}
        $disabled={props.disabled}
        className={className}
        style={style}
      >
        <InputFrame
          as={hasLabel ? "label" : "div"}
          label={label}
          $labelPosition={labelPosition}
          htmlFor={hasLabel ? inputId : undefined}
        >
          <If is={label}>
            <InputLabel $labelPosition={labelPosition} subtle muted>
              {label}
              {required}
            </InputLabel>
          </If>
          <InputLayout>
            <If is={prefix}>
              <PrefixFrame subtle muted aria-hidden="true">
                {prefix}
              </PrefixFrame>
            </If>
            <HTMLInput
              ref={ref}
              aria-required={props.required || undefined}
              {...inputProps}
              id={inputId}
              aria-invalid={resolvedInvalid ? true : props["aria-invalid"]}
              aria-describedby={describedBy}
              aria-errormessage={
                hasErrorText ? errorId : props["aria-errormessage"]
              }
            />
            <If is={suffix}>
              <SuffixFrame subtle muted aria-hidden="true">
                {suffix}
              </SuffixFrame>
            </If>
          </InputLayout>
        </InputFrame>
        <If is={icon}>
          <ControlsFrame>{icon}</ControlsFrame>
        </If>
        <If is={controls}>
          <ControlsFrame>{controls}</ControlsFrame>
        </If>
      </InputBorder>
      {hasErrorText ? (
        <ErrorMessage id={errorId} message={errorText ?? ""} />
      ) : null}
    </>
  );
});

InputField.Icon = IconSlot;
InputField.Controls = ControlsSlot;
InputField.Label = LabeledInput;
