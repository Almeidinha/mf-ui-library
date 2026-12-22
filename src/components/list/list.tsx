import { Borders, Focus, Surface, TextColors } from "foundation/colors";
import { Gap, Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { FC, PropsWithChildren } from "helpers/generic-types";
import { createContext, ReactNode, useContext } from "react";
import { css, styled } from "styled-components";

export type ListProps = PropsWithChildren<{
  dense?: boolean;
  dividers?: boolean;
  className?: string;
  "aria-label"?: string;
}>;

export type ListItemProps = PropsWithChildren<{
  primary: ReactNode;
  secondary?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  className?: string;
}>;

const ListContext = createContext<{ dense: boolean }>({ dense: false });

const Root = styled.ul<{ $dividers: boolean }>`
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;

  & > li + li {
    border-top: ${({ $dividers }) =>
      $dividers ? `1px solid ${Borders.Default.Muted}` : "none"};
  }
`;

const ItemRoot = styled.li<{
  $selected?: boolean;
  $disabled?: boolean;
}>`
  background: ${({ $selected }) =>
    $selected ? Surface.Selected.Soft : "transparent"};
  opacity: ${({ $disabled }) => ($disabled ? 0.5 : 1)};
`;

const rowStyles = css<{ $dense: boolean }>`
  display: flex;
  align-items: center;
  gap: ${Gap.s};
  width: 100%;
  box-sizing: border-box;
  padding: ${({ $dense }) =>
    $dense ? `${Padding.xxs} ${Padding.xs}` : `${Padding.xs} ${Padding.s}`};
  text-align: start;
  font: inherit;
  color: inherit;
`;

const ItemButton = styled.button.attrs({ type: "button" })<{ $dense: boolean }>`
  ${rowStyles};
  border: 0;
  background: transparent;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: ${Surface.Default.Hover};
  }

  &:focus-visible {
    outline: 2px solid ${Focus.Default};
    outline-offset: -2px;
  }

  &:disabled {
    cursor: not-allowed;
  }
`;

const ItemContent = styled.div<{ $dense: boolean }>`
  ${rowStyles};
`;

const Leading = styled.span`
  display: inline-flex;
  flex: none;
  color: ${TextColors.Muted};
`;

const Trailing = styled.span`
  display: inline-flex;
  flex: none;
  margin-inline-start: auto;
  color: ${TextColors.Muted};
`;

const TextColumn = styled.span`
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
`;

const PrimaryText = styled.span`
  ${TypographyStyles.Body};
  color: ${TextColors.Default};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const SecondaryText = styled.span`
  ${TypographyStyles.Caption};
  color: ${TextColors.Neutral};
`;

export const ListItem: FC<ListItemProps> = ({
  children,
  primary,
  secondary,
  leading,
  trailing,
  onClick,
  selected = false,
  disabled = false,
  className,
}) => {
  const { dense } = useContext(ListContext);

  const content = (
    <>
      {leading ? <Leading aria-hidden="true">{leading}</Leading> : null}
      <TextColumn>
        <PrimaryText>{primary}</PrimaryText>
        {secondary ? <SecondaryText>{secondary}</SecondaryText> : null}
        {children}
      </TextColumn>
      {trailing ? <Trailing>{trailing}</Trailing> : null}
    </>
  );

  return (
    <ItemRoot className={className} $selected={selected} $disabled={disabled}>
      {onClick ? (
        <ItemButton $dense={dense} disabled={disabled} onClick={onClick}>
          {content}
        </ItemButton>
      ) : (
        <ItemContent $dense={dense}>{content}</ItemContent>
      )}
    </ItemRoot>
  );
};

type ListComponent = FC<ListProps> & {
  Item: typeof ListItem;
};

const ListBase: FC<ListProps> = ({
  children,
  dense = false,
  dividers = false,
  className,
  "aria-label": ariaLabel,
}) => {
  return (
    <ListContext.Provider value={{ dense }}>
      <Root className={className} $dividers={dividers} aria-label={ariaLabel}>
        {children}
      </Root>
    </ListContext.Provider>
  );
};

export const List = ListBase as ListComponent;
List.Item = ListItem;
