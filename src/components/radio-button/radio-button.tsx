import { Borders, Focus, Icons, Surface } from "foundation/colors";
import { Motion, transition } from "foundation/motion";
import { Radii } from "foundation/radii";
import { Margin, Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { FC } from "helpers/generic-types";
import { is } from "helpers/safe-navigation";
import { InputHTMLAttributes, ReactNode } from "react";
import { styled } from "styled-components";

const Radio = styled.input`
  -webkit-appearance: none;
  appearance: none;
  position: relative;
  margin: ${Margin.none};
  width: 32px;
  height: 32px;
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
    border: 2px solid ${Borders.Default.Dark};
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
    border-color: ${Focus.Default};
  }

  &:checked::before {
    border-color: ${Borders.Highlight.Default};
  }

  &:checked::after {
    background-color: ${Icons.Highlight};
  }

  &:checked:hover::before {
    background-color: ${Surface.Default.Default};
    border-color: ${Icons.Highlight};
  }

  &:focus {
    outline: none;
  }

  &:focus-visible {
    outline: 2px auto ${Focus.Default};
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
`;

const LabelText = styled.span`
  margin-inline-start: ${Margin.xs};
`;

export type RadioButtonProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  label: string | ReactNode;
};

export const RadioButton: FC<RadioButtonProps> = ({
  className,
  label,
  disabled,
  onChange,
  checked,
  id,
  ...htmlProps
}) => {
  return (
    <Label htmlFor={id} $disabled={is(disabled)} className={className}>
      <Radio
        id={id}
        type="radio"
        disabled={disabled}
        onChange={onChange}
        checked={checked}
        {...htmlProps}
      />
      <LabelText>{label}</LabelText>
    </Label>
  );
};
