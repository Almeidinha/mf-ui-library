import { VisuallyHidden } from "components/shared-styled-components";
import { Borders, Surface, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Gap, Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { safeArray } from "helpers/safe-navigation";
import { forwardRef, HTMLAttributes, ReactNode } from "react";
import { styled } from "styled-components";

export type TimelineItemStatus =
  | "default"
  | "active"
  | "success"
  | "warning"
  | "critical";

export type TimelineItem = {
  /**
   * Stable key for reordering/filtering. Falls back to the item index —
   * title/timestamp-derived keys collided on repeated titles.
   */
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  timestamp?: ReactNode;
  /** Decorative marker content (rendered aria-hidden). */
  icon?: ReactNode;
  status?: TimelineItemStatus;
};

function getItemKey(item: TimelineItem, index: number): string {
  return item.id ?? `timeline-item-${index}`;
}

export type TimelineProps = HTMLAttributes<HTMLOListElement> & {
  items: TimelineItem[];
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
  /* GRAY[400]: GRAY[200] measured ~1.18:1 against page backgrounds */
  background: ${Borders.Default.Dark};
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

export const Timeline = forwardRef<HTMLOListElement, TimelineProps>(
  function Timeline(
    { items, className, "aria-label": ariaLabel, ...rest },
    ref,
  ) {
    const safeItems = safeArray(items).filter(Boolean);

    return (
      <List
        {...rest}
        ref={ref}
        className={className}
        aria-label={ariaLabel ?? "Timeline"}
      >
        {safeItems.map((item, index) => {
          const status: TimelineItemStatus =
            item.status && STATUS_COLORS[item.status] ? item.status : "default";

          return (
            <ItemRow key={getItemKey(item, index)}>
              <MarkerColumn>
                <Marker $status={status} aria-hidden="true">
                  {item.icon ?? <Dot />}
                </Marker>
                {index < safeItems.length - 1 ? (
                  <Connector aria-hidden="true" />
                ) : null}
              </MarkerColumn>

              <Content>
                <Header>
                  <Title>{item.title}</Title>
                  {status !== "default" ? (
                    <VisuallyHidden>({status})</VisuallyHidden>
                  ) : null}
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
  },
);
