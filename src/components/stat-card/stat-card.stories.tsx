import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconMinor } from "components/icon";
import { Flex } from "components/layout";
import { Gap } from "foundation/spacing";

import { StatCard, StatCardProps } from "./stat-card";

type StatCardStoryArgs = StatCardProps & {
  preset?: "single" | "dashboard";
};

const meta = {
  title: "Components/StatCard",
  component: StatCard,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { StatCard } from "@almeidinha/mf-ui/stat-card";

<StatCard
  label="Revenue"
  value="$1.2M"
  delta="+12.4%"
  trend="up"
  description="vs. last quarter"
/>
\`\`\`

Use \`positiveTrend\` for metrics where a downward trend is good (churn, latency).
\`footer\` accepts anything - a sparkline, a link or a small breakdown. While
\`loading\`, the value/delta/footer are replaced by skeletons; the description
stays visible as static context.

Use the story's \`preset\` control to switch between a single card (driven by
the props below) and a dashboard row of four cards.

        `,
      },
    },
  },
  args: {
    preset: "single",
    label: "Revenue",
    value: "$1.2M",
    delta: "+12.4%",
    trend: "up",
    positiveTrend: "up",
    description: "vs. last quarter",
    loading: false,
  },
  argTypes: {
    preset: {
      description:
        "Story-only preset: 'single' renders one card from the props below; 'dashboard' renders a row of four demo cards.",
      control: { type: "radio" },
      options: ["single", "dashboard"],
      table: {
        category: "Demo",
        defaultValue: { summary: "single" },
      },
    },
    label: {
      description: "Metric name shown above the value.",
      table: {
        category: "Content",
        defaultValue: { summary: "Revenue" },
      },
    },
    value: {
      description: "The headline metric value.",
      control: "text",
      table: {
        category: "Content",
      },
    },
    delta: {
      description: 'Change indicator, e.g. "+12.4%".',
      control: "text",
      table: {
        category: "Content",
      },
    },
    description: {
      description: "Context shown below the value/delta, e.g. the period.",
      table: {
        category: "Content",
      },
    },
    icon: {
      description: "Decorative icon shown beside the label.",
      control: false,
      table: { category: "Content", disable: true },
    },
    footer: {
      description:
        "Extra content below the description (sparkline, link, breakdown). Hidden while loading.",
      control: false,
      table: { category: "Content", disable: true },
    },
    trend: {
      description:
        "Direction of the change. Drives the arrow and the delta tone together with positiveTrend.",
      control: "inline-radio",
      options: ["up", "down", "flat"],
      table: {
        category: "Behavior",
        defaultValue: { summary: "undefined (neutral)" },
      },
    },
    positiveTrend: {
      description:
        "Which trend counts as good. Defaults to 'up'; use 'down' for churn/latency-style metrics.",
      control: "inline-radio",
      options: ["up", "down"],
      table: {
        category: "Behavior",
        defaultValue: { summary: "up" },
      },
    },
    loading: {
      description:
        "Replaces value/delta (and footer) with skeletons and sets aria-busy.",
      control: { type: "boolean" },
      table: {
        category: "State",
        defaultValue: { summary: "false" },
      },
    },
  },
  render: function Render(args: StatCardStoryArgs) {
    const { preset, ...rest } = args;

    if (preset === "dashboard") {
      return (
        <Flex gap={Gap.s} style={{ flexWrap: "wrap" }}>
          <StatCard
            label="Revenue"
            value="$1.2M"
            delta="+12.4%"
            trend="up"
            description="vs. last quarter"
            icon={<IconMinor.Bars />}
          />
          <StatCard
            label="Active users"
            value="18,204"
            delta="+3.1%"
            trend="up"
            description="last 30 days"
            icon={<IconMinor.User />}
          />
          <StatCard
            label="Churn"
            value="2.4%"
            delta="+0.3%"
            trend="up"
            positiveTrend="down"
            description="vs. last month"
            icon={<IconMinor.BarsFilter />}
          />
          <StatCard
            label="Latency"
            value="184ms"
            delta="0"
            trend="flat"
            description="p95, last hour"
            icon={<IconMinor.Bars />}
          />
        </Flex>
      );
    }

    return <StatCard {...rest} />;
  },
} satisfies Meta<StatCardStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
