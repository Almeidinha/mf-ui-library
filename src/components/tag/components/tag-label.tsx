import { Flex } from "components/layout";
import { Surface, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { FC, PropsWithChildren } from "helpers/generic-types";
import { is } from "helpers/safe-navigation";
import { HTMLAttributes } from "react";
import { styled } from "styled-components";

const LabelFrame = styled(Flex)<{
  $disabled: boolean;
  $closable: boolean;
}>`
  background: ${(props) =>
    props.$disabled ? Surface.Neutral.Muted : Surface.Neutral.Default};
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: ${Padding.xxxs} ${Padding.xs} ${Padding.xxxs} ${Padding.xs};
  width: 100%;
  border-radius: ${(props) =>
    props.$closable ? `${Radii.sm} 0px 0px ${Radii.sm}` : Radii.sm};
  word-break: break-all;
  ${TypographyStyles.Body}
`;

// A span, not the typography <label>: there is no form control for a
// label element to label here, and font styling inherits from LabelFrame.
const LabelText = styled.span<{
  $disabled: boolean;
}>`
  color: ${(props) => (props.$disabled ? TextColors.Soft : TextColors.Default)};
`;

interface IProps extends HTMLAttributes<HTMLLabelElement>, PropsWithChildren {
  closable?: boolean;
  disabled?: boolean;
}

export const TagLabel: FC<IProps> = ({ disabled, closable, children }) => {
  const isDisabled = is(disabled);
  const isClosable = is(closable);

  return (
    <LabelFrame $disabled={isDisabled} $closable={isClosable}>
      <LabelText $disabled={isDisabled}>{children}</LabelText>
    </LabelFrame>
  );
};
