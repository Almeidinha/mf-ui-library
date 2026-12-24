import {
  Actions,
  Borders,
  Focus,
  Interactive,
  Surface,
} from "foundation/colors";
import { Radii } from "foundation/radii";
import { Margin } from "foundation/spacing";
import { styled } from "styled-components";

import { checkSvg, indeterminateSvg } from "./helpers";

export const StyledCheckbox = styled.input.withConfig({
  shouldForwardProp: (prop) => !["indeterminate"].includes(prop),
})<{
  $error?: boolean;
}>`
  appearance: none;
  -webkit-appearance: none;
  position: relative;
  /* 32px touch target; the visual stays 22px via the inset. */
  width: 32px;
  height: 32px;
  /* Fixed-size control: never shrink as a flex item (e.g. in grid cells). */
  flex: none;
  margin: ${Margin.none};
  cursor: pointer;
  outline: none;

  &::before {
    content: "";
    position: absolute;
    inset: 5px;
    border-radius: ${Radii.sm};
    box-sizing: border-box;
    border: 2px solid
      ${({ $error }) =>
        $error ? Borders.Critical.Default : Interactive.Default.Disabled};
    background: ${({ $error }) =>
      $error ? Surface.Critical.Muted : Surface.Default.Default};
  }

  &:checked::before,
  &:indeterminate::before {
    background: ${({ $error }) =>
      $error ? Actions.Critical.Default : Interactive.Default.Default};
    border-color: ${({ $error }) =>
      $error ? Actions.Critical.Default : Interactive.Default.Default};
  }

  &:checked::after {
    content: "";
    position: absolute;
    background-image: url("${checkSvg}");
    background-repeat: no-repeat;
    width: 16px;
    height: 16px;
    inset-inline-start: 8px;
    top: 9px;
  }

  &:indeterminate::after {
    content: "";
    position: absolute;
    background-image: url("${indeterminateSvg}");
    background-repeat: no-repeat;
    width: 14px;
    height: 16px;
    inset-inline-start: 9px;
    top: 13px;
  }

  &:focus-visible::before {
    outline: 2px solid ${Focus.Default};
    outline-offset: 2px;
  }

  &:disabled {
    cursor: not-allowed;
  }

  &:disabled::before {
    background: ${Surface.Default.Muted};
    border-color: ${Borders.Default.Default};
  }

  &:disabled:checked::before,
  &:disabled:indeterminate::before {
    background: ${Interactive.Default.Disabled};
    border-color: ${Borders.Default.Dark};
  }
`;
