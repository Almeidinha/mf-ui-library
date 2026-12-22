import { Body, Heading4 } from "components/typography";
import { Borders, Icons, Surface } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Gap, Padding } from "foundation/spacing";
import { FC, PropsWithChildren } from "helpers/generic-types";
import { ReactNode } from "react";
import { css, RuleSet, styled } from "styled-components";

export type EmptyStateSize = "small" | "medium" | "large";

export type EmptyStateProps = PropsWithChildren<{
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  /** Primary action rendered below the text, e.g. a Button. */
  action?: ReactNode;
  size?: EmptyStateSize;
  className?: string;
  /** Announces the state to assistive tech when it appears. */
  live?: boolean;
}>;

const SIZE_STYLES: Record<EmptyStateSize, RuleSet<object>> = {
  small: css`
    --empty-state-padding: ${Padding.m};
    --empty-state-gap: ${Gap.xs};
    --empty-state-icon-size: 36px;
  `,
  medium: css`
    --empty-state-padding: ${Padding.l};
    --empty-state-gap: ${Gap.s};
    --empty-state-icon-size: 48px;
  `,
  large: css`
    --empty-state-padding: ${Padding.xl};
    --empty-state-gap: ${Gap.m};
    --empty-state-icon-size: 64px;
  `,
};

const Root = styled.div<{ $size: EmptyStateSize }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: var(--empty-state-gap);
  padding: var(--empty-state-padding);
  box-sizing: border-box;
  width: 100%;

  ${({ $size }) => SIZE_STYLES[$size]}
`;

const IconFrame = styled.div`
  width: var(--empty-state-icon-size);
  height: var(--empty-state-icon-size);
  border-radius: ${Radii.pill};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: ${Surface.Default.Muted};
  border: 1px solid ${Borders.Default.Muted};
  color: ${Icons.Muted};
  flex: none;
`;

const Title = styled(Heading4)`
  margin: 0;
`;

const Description = styled(Body)`
  margin: 0;
  max-width: 48ch;
`;

const ActionRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: ${Gap.xs};
  margin-top: ${Gap.xxs};
`;

export const EmptyState: FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
  size = "medium",
  className,
  live = false,
  children,
}) => {
  return (
    <Root
      $size={size}
      className={className}
      role={live ? "status" : undefined}
      aria-live={live ? "polite" : undefined}
    >
      {icon ? <IconFrame aria-hidden="true">{icon}</IconFrame> : null}
      <Title>{title}</Title>
      {description ? <Description muted>{description}</Description> : null}
      {action || children ? (
        <ActionRow>
          {action}
          {children}
        </ActionRow>
      ) : null}
    </Root>
  );
};
