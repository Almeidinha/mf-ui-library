import { IconMinor } from "components/icon";
import { Flex } from "components/layout";
import { Body } from "components/typography";
import { Icons, TextColors } from "foundation/colors";
import { Margin } from "foundation/spacing";
import React from "react";
import { styled } from "styled-components";

const ErrorMessageWrapper = styled(Flex)`
  margin: ${Margin.xxs} ${Margin.none} ${Margin.xxs};
  & path {
    fill: ${Icons.Critical};
  }
  div {
    margin-inline-start: ${Margin.xs};
    color: ${TextColors.Critical};
  }
`;

export const ErrorMessage: React.FC<{
  message: string;
  className?: string;
  id?: string;
}> = ({ message, className, id }) => {
  return (
    <ErrorMessageWrapper align="center" className={className} id={id}>
      <IconMinor.CircleExclamation />
      <Body>{message}</Body>
    </ErrorMessageWrapper>
  );
};
