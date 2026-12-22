import { CopyButton } from "components/copy-button";
import { Borders, Surface, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Gap, Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { FC } from "helpers/generic-types";
import { styled } from "styled-components";

export type CodeBlockProps = {
  code: string;
  /** Adds a `language-*` class for external highlighters. */
  language?: string;
  filename?: string;
  showLineNumbers?: boolean;
  copyable?: boolean;
  /** Max height in px before the block scrolls. */
  maxHeight?: number;
  className?: string;
};

const MONO_FONT =
  '"SFMono-Regular", Menlo, Consolas, "Liberation Mono", monospace';

const Root = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  border: 1px solid ${Borders.Default.Muted};
  border-radius: ${Radii.md};
  background: ${Surface.Default.Muted};
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${Gap.xs};
  padding: 2px 4px 2px ${Padding.xs};
  border-bottom: 1px solid ${Borders.Default.Muted};
  background: ${Surface.Default.Default};
`;

const FileName = styled.span`
  ${TypographyStyles.Caption};
  color: ${TextColors.Muted};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Pre = styled.pre.attrs<{ $maxHeight?: number }>(({ $maxHeight }) => ({
  // A scrollable region must be keyboard reachable.
  tabIndex: $maxHeight !== undefined ? 0 : undefined,
}))`
  margin: 0;
  padding: ${Padding.s};
  overflow: auto;
  max-height: ${({ $maxHeight }) =>
    $maxHeight !== undefined ? `${$maxHeight}px` : undefined};
  font-family: ${MONO_FONT};
  font-size: 12px;
  line-height: 1.6;
  color: ${TextColors.Default};
  tab-size: 2;
`;

const Code = styled.code`
  font-family: inherit;
`;

const Line = styled.span`
  display: flex;
  gap: ${Gap.s};
`;

const LineNumber = styled.span`
  flex: none;
  min-width: 2ch;
  text-align: end;
  color: ${TextColors.Muted};
  user-select: none;
`;

const LineContent = styled.span`
  white-space: pre;
`;

export const CodeBlock: FC<CodeBlockProps> = ({
  code,
  language,
  filename,
  showLineNumbers = false,
  copyable = true,
  maxHeight,
  className,
}) => {
  const lines = code.replace(/\n$/, "").split("\n");
  const showHeader = Boolean(filename) || copyable;

  return (
    <Root className={className}>
      {showHeader ? (
        <Header>
          <FileName>{filename}</FileName>
          {copyable ? (
            <CopyButton
              value={code}
              size="small"
              variant="plain"
              aria-label="Copy code"
            />
          ) : null}
        </Header>
      ) : null}

      <Pre $maxHeight={maxHeight}>
        {showLineNumbers ? (
          <Code className={language ? `language-${language}` : undefined}>
            {lines.map((line, index) => (
              <Line key={`line-${index + 1}`}>
                <LineNumber data-line-number={index + 1} aria-hidden="true">
                  {index + 1}
                </LineNumber>
                <LineContent>{line === "" ? " " : line}</LineContent>
              </Line>
            ))}
          </Code>
        ) : (
          <Code className={language ? `language-${language}` : undefined}>
            {code}
          </Code>
        )}
      </Pre>
    </Root>
  );
};
