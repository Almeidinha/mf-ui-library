import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconMinor } from "components/icon";

import { Timeline, TimelineItem, TimelineProps } from "./timeline";

type TimelineStoryArgs = TimelineProps & {
  preset?: "statuses" | "icons";
};

const statusItems: TimelineItem[] = [
  {
    title: "Report created",
    description: "Quarterly revenue by region",
    timestamp: "2 hours ago",
    status: "success",
  },
  {
    title: "Filters changed",
    description: "Region is South America and revenue > 100k",
    timestamp: "1 hour ago",
    status: "active",
  },
  {
    title: "Export requested",
    description: "CSV export is being prepared",
    timestamp: "5 min ago",
    status: "warning",
  },
  {
    title: "Export failed",
    description: "The data source timed out. Try again.",
    timestamp: "just now",
    status: "critical",
  },
];

const iconItems: TimelineItem[] = [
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
Status is conveyed to assistive tech as visually-hidden text (the marker
itself is decorative).

Use the story's \`preset\` control to switch between status dots and
custom icons (\`items\` from Controls applies to the statuses preset).

---

## How to use

\`\`\`tsx
import { Timeline } from "@almeidinha/mf-ui/timeline";

<Timeline
  items={[
    { title: "Report created", timestamp: "2 hours ago", status: "success" },
    { title: "Export failed", timestamp: "just now", status: "critical" },
  ]}
/>
\`\`\`
        `,
      },
    },
  },
  args: {
    preset: "statuses",
    items: statusItems,
    "aria-label": "Timeline",
  },
  argTypes: {
    preset: {
      description:
        "Story-only preset: 'statuses' renders the controllable items below; 'icons' renders items with custom marker icons.",
      control: { type: "radio" },
      options: ["statuses", "icons"],
      table: {
        category: "Demo",
        defaultValue: { summary: "statuses" },
      },
    },
    items: {
      description:
        "Timeline entries in display order. Provide `id` for stable keys when reordering/filtering.",
      control: "object",
      table: {
        category: "Data",
        defaultValue: { summary: "statusItems (demo)" },
      },
    },
    "aria-label": {
      description: "Accessible name for the timeline list.",
      control: { type: "text" },
      table: {
        category: "Content",
        defaultValue: { summary: "Timeline" },
      },
    },
  },
  render: function Render(args: TimelineStoryArgs) {
    const { preset, ...rest } = args;

    return (
      <Timeline {...rest} items={preset === "icons" ? iconItems : rest.items} />
    );
  },
} satisfies Meta<TimelineStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
