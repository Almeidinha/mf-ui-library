import { OptionItem } from "components/menu-core/option-primitives";
import { Borders, Surface } from "foundation/colors";
import { Margin, Padding } from "foundation/spacing";
import { styled } from "styled-components";

import { menuPositionType } from "../types";

export {
  CheckIcon,
  OptionItem,
  SelectLabel,
} from "components/menu-core/option-primitives";

export const EmptyOptionItem = styled(OptionItem)<{
  $menuPosition?: "top" | "bottom";
}>`
  padding-inline-start: ${Padding.xs};
  border: 1px solid ${Borders.Default.Muted};
  background-color: ${Surface.Default.Default};
  position: absolute;
  margin: ${Margin.none};
  width: 100%;
  height: 54px;
  box-shadow: ${({ $menuPosition }) =>
    $menuPosition === menuPositionType.BOTTOM
      ? "0px 2px 10px 0px rgba(0, 0, 0, 0.10)"
      : "0px -2px 10px 0px rgba(0, 0, 0, 0.10)"};
  &:hover {
    background-color: ${Surface.Default.Default};
  }
`;
