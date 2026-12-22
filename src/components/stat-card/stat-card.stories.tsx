import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconMinor } from "components/icon";
import { Flex } from "components/layout";
import { Gap } from "foundation/spacing";

import { StatCard, StatCardProps } from "./stat-card";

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
\`footer\` accepts anything - a sparkline, a link or a small breakdown.

        `,
      },
    },
  },
  args: {
    label: "Revenue",
    value: "$1.2M",
    delta: "+12.4%",
    trend: "up",
    positiveTrend: "up",
    description: "vs. last quarter",
    loading: false,
  },
  argTypes: {
    trend: {
      control: "inline-radio",
      options: ["up", "down", "flat"],
    },
    positiveTrend: {
      control: "inline-radio",
      options: ["up", "down"],
    },
    icon: { control: false },
    footer: { control: false },
    value: { control: "text" },
    delta: { control: "text" },
  },
} satisfies Meta<StatCardProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Dashboard: Story = {
  render: () => (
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
  ),
  parameters: { controls: { disable: true } },
};

export const Loading: Story = {
  args: { loading: true },
};
