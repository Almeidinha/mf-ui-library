import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconMinor } from "components/icon";
import { useArgs } from "storybook/internal/preview-api";

import {
  NotificationCenter,
  NotificationCenterProps,
} from "./notification-center";

type NotificationCenterStoryArgs = NotificationCenterProps & {
  /** Story-only: swap in the empty notification list. */
  preset?: "default" | "empty";
};

const meta: Meta<NotificationCenterStoryArgs> = {
  title: "Components/NotificationCenter",
  component: NotificationCenter,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
A bell trigger with an unread count that opens a panel of notifications.
Items can be read or unread, dismissed, or marked all as read.

The story holds the notifications in story state: clicking an item marks it
read, dismiss removes it, and "Mark all as read" clears the unread badge.
Use the \`preset\` story control to preview the empty state.
        `,
      },
    },
  },
  args: {
    notifications: [
      {
        id: "1",
        title: "Export ready",
        description: "Revenue by region (CSV) is ready to download.",
        timestamp: "2 minutes ago",
        icon: <IconMinor.Check />,
      },
      {
        id: "2",
        title: "New comment",
        description: "Ana commented on your dashboard.",
        timestamp: "1 hour ago",
        icon: <IconMinor.Comment />,
        read: true,
      },
      {
        id: "3",
        title: "Sync failed",
        description: "The Snowflake connection timed out.",
        timestamp: "Yesterday",
        icon: <IconMinor.CircleExclamation />,
      },
    ],
    maxHeight: 320,
    disabled: false,
    preset: "default",
  },
  argTypes: {
    notifications: { control: "object" },
    title: { control: "text" },
    emptyText: { control: "text" },
    maxHeight: { control: "number" },
    disabled: { control: "boolean" },
    "aria-label": { control: "text" },
    onNotificationClick: { control: false },
    onDismiss: { control: false },
    onMarkAllRead: { control: false },
    preset: {
      description: "Story-only: preview the default list or the empty state.",
      control: { type: "radio" },
      options: ["default", "empty"],
      table: {
        category: "Story controls",
        defaultValue: { summary: "default" },
      },
    },
  },
  render: function Render(args) {
    const [{ notifications: argNotifications, preset }, updateArgs] =
      useArgs<NotificationCenterStoryArgs>();
    const { preset: _preset, ...rest } = args;

    const notifications = preset === "empty" ? [] : (argNotifications ?? []);

    const updateNotifications = (
      next: NotificationCenterStoryArgs["notifications"],
    ) => {
      updateArgs({
        notifications: next,
        ...(preset === "empty" ? { preset: "default" as const } : {}),
      });
    };

    return (
      <NotificationCenter
        {...rest}
        notifications={notifications}
        onNotificationClick={(notification) =>
          updateNotifications(
            notifications.map((item) =>
              item.id === notification.id ? { ...item, read: true } : item,
            ),
          )
        }
        onDismiss={(id) =>
          updateNotifications(notifications.filter((item) => item.id !== id))
        }
        onMarkAllRead={() =>
          updateNotifications(
            notifications.map((item) => ({ ...item, read: true })),
          )
        }
      />
    );
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
