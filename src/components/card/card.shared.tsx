import { Flex } from "components/layout";
import { Heading3 } from "components/typography";
import { Margin, Padding } from "foundation/spacing";
import { styled } from "styled-components";

export const CardHeading = styled(Flex).attrs({ justify: "space-between" })`
  margin: ${Margin.none} ${Margin.l} ${Margin.none} ${Margin.l};
  padding-top: ${Padding.l};
`;

export const CardHeadingText = styled(Heading3)`
  margin-bottom: ${Margin.none};
`;

export function joinIds(...ids: Array<string | undefined>) {
  const value = ids.filter(Boolean).join(" ");
  return value || undefined;
}
