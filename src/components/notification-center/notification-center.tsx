import { Icon, IconMinor } from "components/icon";
import { Button } from "components/molecules/button";
import { Popover } from "components/popover";
import { VisuallyHidden } from "components/shared-styled-components";
import { Body, Label } from "components/typography";
import { Actions, Borders, Surface, TextColors } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Gap, Margin, Padding } from "foundation/spacing";
import { TypographyStyles } from "foundation/typography";
import { FC } from "helpers/generic-types";
import { ReactNode, useState } from "react";
import { styled } from "styled-components";

export type NotificationItem = {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  timestamp?: ReactNode;
  read?: boolean;
  icon?: ReactNode;
  onClick?: () => void;
};

export type NotificationCenterProps = {
  notifications: NotificationItem[];
  onNotificationClick?: (notification: NotificationItem) => void;
  onDismiss?: (id: string) => void;
  onMarkAllRead?: () => void;
  title?: string;
  emptyText?: string;
  maxHeight?: number;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
};

const CountBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: ${Radii.pill};
  background: ${Actions.Critical.Default};
  color: ${TextColors.OnCritical};
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
  box-sizing: border-box;
`;

const Panel = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${Gap.xs};
  min-width: 280px;
  max-width: 340px;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${Gap.xs};
`;

const List = styled.ul<{ $maxHeight: number }>`
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
  max-height: ${({ $maxHeight }) => $maxHeight}px;
  overflow-y: auto;
`;

const RowFrame = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 2px;
  border-radius: ${Radii.sm};

  &:hover {
    background: ${Surface.Default.Hover};
  }
`;

const RowButton = styled.button.attrs({ type: "button" })<{ $read: boolean }>`
  display: flex;
  align-items: flex-start;
  gap: ${Gap.xs};
  flex: 1;
  min-width: 0;
  padding: ${Padding.xs};
  border: 0;
  border-radius: ${Radii.sm};
  background: ${({ $read }) => ($read ? "transparent" : Surface.Selected.Soft)};
  text-align: start;
  cursor: pointer;
  font: inherit;
  color: inherit;

  &:focus-visible {
    outline: 2px solid ${Actions.Primary.Default};
    outline-offset: -2px;
  }
`;

const IconFrame = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: ${Radii.pill};
  background: ${Surface.Default.Muted};
  color: ${TextColors.Muted};
`;

const TextColumn = styled.span`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
`;

const TitleRow = styled.span`
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
`;

const ItemTitle = styled.span`
  ${TypographyStyles.Label};
  font-weight: 600;
  color: ${TextColors.Default};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const UnreadDot = styled.span`
  width: 6px;
  height: 6px;
  border-radius: ${Radii.pill};
  background: ${Actions.Primary.Default};
  flex: none;
`;

const ItemDescription = styled.span`
  ${TypographyStyles.Caption};
  color: ${TextColors.Muted};
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
`;

const Timestamp = styled.span`
  ${TypographyStyles.Caption};
  color: ${TextColors.Soft};
`;

const EmptyText = styled(Body)`
  margin: 0;
  padding: ${Padding.m};
  text-align: center;
`;

const Separator = styled.div`
  border-top: 1px solid ${Borders.Default.Muted};
  margin: ${Margin.xxs} 0;
`;

export const NotificationCenter: FC<NotificationCenterProps> = ({
  notifications,
  onNotificationClick,
  onDismiss,
  onMarkAllRead,
  title = "Notifications",
  emptyText = "You're all caught up.",
  maxHeight = 320,
  disabled = false,
  className,
  "aria-label": ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const unreadCount = notifications.filter((item) => !item.read).length;
  const resolvedLabel = ariaLabel ?? title;

  const handleItemClick = (notification: NotificationItem) => {
    notification.onClick?.();
    onNotificationClick?.(notification);
    setOpen(false);
  };

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      disabled={disabled}
      placement="bottom-end"
      offset={4}
      aria-label={resolvedLabel}
      className={className}
      trigger={
        <Button
          plain
          subtle
          disabled={disabled}
          aria-label={
            unreadCount > 0
              ? `${resolvedLabel}, ${unreadCount} unread`
              : resolvedLabel
          }
          IconPrefix={Icon.Bell}
        >
          {unreadCount > 0 ? (
            <CountBadge aria-hidden="true">{unreadCount}</CountBadge>
          ) : null}
        </Button>
      }
      content={
        <Panel>
          <Header>
            <Label strong>{title}</Label>
            {onMarkAllRead && unreadCount > 0 ? (
              <Button plain subtle onClick={onMarkAllRead}>
                Mark all as read
              </Button>
            ) : null}
          </Header>

          <Separator />

          {notifications.length === 0 ? (
            <EmptyText muted>{emptyText}</EmptyText>
          ) : (
            <List $maxHeight={maxHeight}>
              {notifications.map((notification) => (
                <li key={notification.id}>
                  <RowFrame>
                    <RowButton
                      $read={Boolean(notification.read)}
                      onClick={() => handleItemClick(notification)}
                    >
                      {notification.icon ? (
                        <IconFrame aria-hidden="true">
                          {notification.icon}
                        </IconFrame>
                      ) : null}

                      <TextColumn>
                        <TitleRow>
                          <ItemTitle>{notification.title}</ItemTitle>
                          {notification.read ? null : (
                            <>
                              <UnreadDot aria-hidden="true" />
                              <VisuallyHidden>Unread</VisuallyHidden>
                            </>
                          )}
                        </TitleRow>

                        {notification.description ? (
                          <ItemDescription>
                            {notification.description}
                          </ItemDescription>
                        ) : null}

                        {notification.timestamp ? (
                          <Timestamp>{notification.timestamp}</Timestamp>
                        ) : null}
                      </TextColumn>
                    </RowButton>

                    {onDismiss ? (
                      <Button
                        plain
                        subtle
                        aria-label={`Dismiss ${typeof notification.title === "string" ? notification.title : notification.id}`}
                        IconPrefix={IconMinor.Xmark}
                        onClick={() => onDismiss(notification.id)}
                      />
                    ) : null}
                  </RowFrame>
                </li>
              ))}
            </List>
          )}
        </Panel>
      }
    />
  );
};
