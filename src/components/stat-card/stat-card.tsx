import { Skeleton } from "components/skeleton";
import { Borders, Icons, Surface, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { shadowSm } from "foundation/shadows";
import { Gap, Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { FC } from "helpers/generic-types";
import { ReactNode } from "react";
import { styled } from "styled-components";

export type StatCardTrend = "up" | "down" | "flat";

export type StatCardProps = {
  label: string;
  value: ReactNode;
  /** Change indicator, e.g. "+12.4%". */
  delta?: ReactNode;
  trend?: StatCardTrend;
  /** Which trend counts as good. Defaults to "up". */
  positiveTrend?: "up" | "down";
  description?: ReactNode;
  icon?: ReactNode;
  /** Extra content below the description, e.g. a sparkline or link. */
  footer?: ReactNode;
  loading?: boolean;
  className?: string;
};

type DeltaTone = "positive" | "negative" | "neutral";

const TREND_SYMBOL: Record<StatCardTrend, string> = {
  up: "↑",
  down: "↓",
  flat: "→",
};

function getDeltaTone(
  trend: StatCardTrend | undefined,
  positiveTrend: "up" | "down",
): DeltaTone {
  if (!trend || trend === "flat") {
    return "neutral";
  }

  return trend === positiveTrend ? "positive" : "negative";
}

const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${Gap.xxs};
  min-width: 180px;
  box-sizing: border-box;
  padding: ${Padding.m};
  background: ${Surface.Default.Default};
  border: 1px solid ${Borders.Default.Muted};
  border-radius: ${Radii.md};
  ${shadowSm};
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${Gap.xs};
`;

const LabelText = styled.span`
  ${TypographyStyles.Caption};
  color: ${TextColors.Muted};
  text-transform: uppercase;
  letter-spacing: 0.04em;
  font-weight: 600;
`;

const IconFrame = styled.span`
  display: inline-flex;
  color: ${Icons.Muted};
  flex: none;
`;

const Value = styled.div`
  ${TypographyStyles.Heading3};
  color: ${TextColors.Default};
  font-variant-numeric: tabular-nums;
`;

const DeltaRow = styled.div<{ $tone: DeltaTone }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  ${TypographyStyles.Label};
  color: ${({ $tone }) =>
    $tone === "positive"
      ? TextColors.Success
      : $tone === "negative"
        ? TextColors.Critical
        : TextColors.Muted};
`;

const Description = styled.span`
  ${TypographyStyles.Caption};
  color: ${TextColors.Muted};
`;

const Footer = styled.div`
  margin-top: ${Gap.xxs};
`;

export const StatCard: FC<StatCardProps> = ({
  label,
  value,
  delta,
  trend,
  positiveTrend = "up",
  description,
  icon,
  footer,
  loading = false,
  className,
}) => {
  return (
    <Root className={className} aria-busy={loading || undefined}>
      <Header>
        <LabelText>{label}</LabelText>
        {icon ? <IconFrame aria-hidden="true">{icon}</IconFrame> : null}
      </Header>

      {loading ? (
        <>
          <Skeleton variant="text" width="60%" height={26} />
          <Skeleton variant="text" width="40%" />
        </>
      ) : (
        <>
          <Value>{value}</Value>

          {delta !== undefined ? (
            <DeltaRow $tone={getDeltaTone(trend, positiveTrend)}>
              {trend ? (
                <span aria-hidden="true">{TREND_SYMBOL[trend]}</span>
              ) : null}
              {delta}
            </DeltaRow>
          ) : null}
        </>
      )}

      {description ? <Description>{description}</Description> : null}
      {footer ? <Footer>{footer}</Footer> : null}
    </Root>
  );
};
