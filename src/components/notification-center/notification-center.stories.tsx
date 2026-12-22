import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconMinor } from "components/icon";

import {
  NotificationCenter,
  NotificationCenterProps,
} from "./notification-center";

const meta = {
  title: "Components/NotificationCenter",
  component: NotificationCenter,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
A bell trigger with an unread count that opens a panel of notifications.
Items can be read or unread, dismissed, or marked all as read.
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
  },
  argTypes: {
    notifications: { control: "object" },
    onNotificationClick: { control: false },
    onDismiss: { control: false },
    onMarkAllRead: { control: false },
  },
} satisfies Meta<NotificationCenterProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    onNotificationClick: () => undefined,
    onDismiss: () => undefined,
    onMarkAllRead: () => undefined,
  },
};

export const Empty: Story = {
  args: {
    notifications: [],
  },
};
