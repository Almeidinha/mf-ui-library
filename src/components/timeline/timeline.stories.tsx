import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconMinor } from "components/icon";

import { Timeline, TimelineProps } from "./timeline";

const items = [
  {
    title: "Report created",
    description: "Quarterly revenue by region",
    timestamp: "2 hours ago",
    status: "success" as const,
  },
  {
    title: "Filters changed",
    description: "Region is South America and revenue > 100k",
    timestamp: "1 hour ago",
    status: "active" as const,
  },
  {
    title: "Export requested",
    description: "CSV export is being prepared",
    timestamp: "5 min ago",
    status: "warning" as const,
  },
  {
    title: "Export failed",
    description: "The data source timed out. Try again.",
    timestamp: "just now",
    status: "critical" as const,
  },
];

const meta = {
  title: "Components/Timeline",
  component: Timeline,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
A vertical activity list. Items take a title, optional description,
timestamp, icon and status color, with connectors drawn between items.
        `,
      },
    },
  },
  args: {
    items,
  },
  argTypes: {
    items: { control: "object" },
  },
} satisfies Meta<TimelineProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const WithIcons: Story = {
  args: {
    items: [
      {
        title: "Build finished",
        timestamp: "10:04",
        icon: <IconMinor.Check />,
        status: "success",
      },
      {
        title: "Deploy started",
        timestamp: "10:06",
        icon: <IconMinor.ArrowUpFromLine />,
        status: "active",
      },
      {
        title: "Waiting for approval",
        timestamp: "10:12",
        icon: <IconMinor.Clock />,
        status: "warning",
      },
    ],
  },
};
