import { VisuallyHidden } from "components/shared-styled-components";
import { Skeleton } from "components/skeleton";
import { Borders, Icons, Surface, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { shadowSm } from "foundation/shadows";
import { Gap, Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { forwardRef, HTMLAttributes, ReactNode } from "react";
import { styled } from "styled-components";

export type StatCardTrend = "up" | "down" | "flat";

export type StatCardProps = HTMLAttributes<HTMLDivElement> & {
  label: string;
  value: ReactNode;
  /** Change indicator, e.g. "+12.4%". */
  delta?: ReactNode;
  trend?: StatCardTrend;
  /** Which trend counts as good. Defaults to "up". */
  positiveTrend?: "up" | "down";
  description?: ReactNode;
  icon?: ReactNode;
  /**
   * Extra content below the description, e.g. a sparkline or link.
   * Hidden while `loading` (the footer is usually data-driven too);
   * the description stays visible as static context.
   */
  footer?: ReactNode;
  loading?: boolean;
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

const TREND_SR_TEXT: Record<StatCardTrend, string> = {
  up: "Trending up:",
  down: "Trending down:",
  flat: "No change:",
};

export const StatCard = forwardRef<HTMLDivElement, StatCardProps>(
  function StatCard(
    {
      label,
      value,
      delta,
      trend,
      positiveTrend = "up",
      description,
      icon,
      footer,
      loading = false,
      ...rest
    },
    ref,
  ) {
    return (
      <Root {...rest} ref={ref} aria-busy={loading || undefined}>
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
                  <>
                    <span aria-hidden="true">{TREND_SYMBOL[trend]}</span>
                    <VisuallyHidden>{TREND_SR_TEXT[trend]}</VisuallyHidden>
                  </>
                ) : null}
                {delta}
              </DeltaRow>
            ) : null}
          </>
        )}

        {description ? <Description>{description}</Description> : null}
        {!loading && footer ? <Footer>{footer}</Footer> : null}
      </Root>
    );
  },
);
