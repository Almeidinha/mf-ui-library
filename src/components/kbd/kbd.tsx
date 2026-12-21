import { Borders, Surface, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { PropsWithChildren } from "helpers/generic-types";
import { styled } from "styled-components";

const KbdFrame = styled.kbd`
  font-family: inherit;
  font-size: 11px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  padding: 3px 5px;
  border: 1px solid ${Borders.Default.Default};
  border-bottom-width: 2px;
  border-radius: ${Radii.sm};
  background: ${Surface.Default.Muted};
  color: ${TextColors.Muted};
  white-space: nowrap;
  box-sizing: border-box;
`;

export type KbdProps = PropsWithChildren<{ className?: string }>;

export const Kbd = ({ children, className }: KbdProps) => (
  <KbdFrame className={className}>{children}</KbdFrame>
);
