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

## How to use

\`\`\`tsx
import { Timeline } from "@almeidinha/mf-ui/timeline";

<Timeline
  items={[
    { title: "Report created", timestamp: "2 hours ago", status: "success" },
    { title: "Filters changed", timestamp: "1 hour ago", status: "active" },
  ]}
/>
\`\`\`

Renders an ordered list with a marker and connector per item.
\`status\` colors the marker (\`default\`, \`active\`, \`success\`, \`warning\`, \`critical\`),
and \`icon\` replaces the default dot.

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
