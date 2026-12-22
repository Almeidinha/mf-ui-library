import { Borders, Surface, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Gap, Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { FC } from "helpers/generic-types";
import { ReactNode } from "react";
import { styled } from "styled-components";

export type TimelineItemStatus =
  | "default"
  | "active"
  | "success"
  | "warning"
  | "critical";

export type TimelineItem = {
  /** Stable key. Falls back to a string title/timestamp, then the index. */
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  timestamp?: ReactNode;
  icon?: ReactNode;
  status?: TimelineItemStatus;
};

function getItemKey(item: TimelineItem, index: number): string {
  if (item.id) {
    return item.id;
  }

  if (typeof item.title === "string") {
    return item.title;
  }

  if (typeof item.timestamp === "string") {
    return item.timestamp;
  }

  return `timeline-item-${index}`;
}

export type TimelineProps = {
  items: TimelineItem[];
  className?: string;
  "aria-label"?: string;
};

const STATUS_COLORS: Record<
  TimelineItemStatus,
  { background: string; color: string }
> = {
  default: {
    background: Surface.Neutral.Muted,
    color: TextColors.Muted,
  },
  active: {
    background: Surface.Selected.Soft,
    color: TextColors.Active,
  },
  success: {
    background: Surface.Success.Soft,
    color: TextColors.Success,
  },
  warning: {
    background: Surface.Warning.Soft,
    color: TextColors.Warning,
  },
  critical: {
    background: Surface.Critical.Soft,
    color: TextColors.Critical,
  },
};

const List = styled.ol`
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const ItemRow = styled.li`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: ${Gap.s};
`;

const MarkerColumn = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const Marker = styled.span<{ $status: TimelineItemStatus }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 24px;
  height: 24px;
  border-radius: ${Radii.pill};
  background: ${({ $status }) => STATUS_COLORS[$status].background};
  color: ${({ $status }) => STATUS_COLORS[$status].color};
  font-size: 12px;
`;

const Dot = styled.span`
  width: 8px;
  height: 8px;
  border-radius: ${Radii.pill};
  background: currentColor;
`;

const Connector = styled.span`
  flex: 1;
  width: 2px;
  min-height: 12px;
  margin: 4px 0;
  background: ${Borders.Default.Muted};
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding-bottom: ${Padding.m};
`;

const Header = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: ${Gap.xs};
  flex-wrap: wrap;
`;

const Title = styled.span`
  ${TypographyStyles.Label};
  font-weight: 600;
  color: ${TextColors.Default};
`;

const Timestamp = styled.span`
  ${TypographyStyles.Caption};
  color: ${TextColors.Muted};
  white-space: nowrap;
`;

const Description = styled.span`
  ${TypographyStyles.Body};
  color: ${TextColors.Muted};
`;

export const Timeline: FC<TimelineProps> = ({
  items,
  className,
  "aria-label": ariaLabel = "Timeline",
}) => {
  return (
    <List className={className} aria-label={ariaLabel}>
      {items.map((item, index) => {
        const status = item.status ?? "default";

        return (
          <ItemRow
            key={getItemKey(item, index)}
          >
            <MarkerColumn>
              <Marker $status={status} aria-hidden="true">
                {item.icon ?? <Dot />}
              </Marker>
              {index < items.length - 1 ? (
                <Connector aria-hidden="true" />
              ) : null}
            </MarkerColumn>

            <Content>
              <Header>
                <Title>{item.title}</Title>
                {item.timestamp ? (
                  <Timestamp>{item.timestamp}</Timestamp>
                ) : null}
              </Header>
              {item.description ? (
                <Description>{item.description}</Description>
              ) : null}
            </Content>
          </ItemRow>
        );
      })}
    </List>
  );
};
