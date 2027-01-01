import { IconMinor } from "components/icon";
import { Flex } from "components/layout";
import { Label } from "components/typography";
import { Icons, Surface } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Padding } from "foundation/spacing";
import { styled } from "styled-components";

import { DEFAULT_ROW_HEIGHT } from "./constants";
import { MenuOptionState } from "./types";

export interface OptionItemProps {
  $state?: MenuOptionState;
  $disabled?: boolean;
  height?: number;
}

/** Shared option row used by every menu/listbox implementation. */
export const OptionItem = styled(Flex).attrs({
  justify: "space-between",
  className: "option-item",
})<OptionItemProps>`
  height: calc(
    ${({ height = DEFAULT_ROW_HEIGHT }) => height}px *
      var(--mfui-density-scale, 1)
  );
  min-width: 0;
  cursor: ${({ $disabled }) => ($disabled ? "not-allowed" : "pointer")};
  opacity: ${({ $disabled }) => ($disabled ? 0.6 : 1)};
  box-sizing: border-box;
  padding: ${Padding.xxs} ${Padding.xxs} ${Padding.none};
  border-radius: ${Radii.lg};
  background-clip: content-box;

  background-color: ${({ $state, $disabled }) => {
    if ($disabled) {
      return Surface.Default.Default;
    }

    switch ($state) {
      case "active":
        return Surface.Selected.Default;
      case "selected":
        return Surface.Default.Hover;
      default:
        return Surface.Default.Default;
    }
  }};

  & > div {
    padding: ${Padding.none} ${Padding.xs};
  }

  &:hover {
    background-color: ${({ $state, $disabled }) => {
      if ($disabled) {
        return Surface.Default.Default;
      }

      switch ($state) {
        case "active":
          return Surface.Selected.Hover;
        case "selected":
          return Surface.Default.Hover;
        default:
          return Surface.Default.Hover;
      }
    }};
  }

  &:active {
    background-color: ${({ $state, $disabled }) => {
      if ($disabled) {
        return Surface.Default.Default;
      }

      switch ($state) {
        case "active":
          return Surface.Selected.Pressed;
        case "selected":
          return Surface.Default.Pressed;
        default:
          return Surface.Default.Pressed;
      }
    }};
  }
`;

export const SelectLabel = styled(Label)`
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  user-select: none;
  box-sizing: border-box;
  /* Label renders a <label> element, which defaults to a text cursor and
     would override the row's pointer. Inherit so the whole row (label
     included) shows pointer (or not-allowed when disabled). */
  cursor: inherit;
`;

export const CheckIcon = styled(IconMinor.Check)`
  padding: 0 ${Padding.xs};
  color: ${Icons.Highlight};
`;
