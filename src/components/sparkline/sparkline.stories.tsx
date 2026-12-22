import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatCard } from "components/stat-card";

import { Sparkline, SparklineProps } from "./sparkline";

const meta = {
  title: "Components/Sparkline",
  component: Sparkline,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { Sparkline } from "@almeidinha/mf-ui/sparkline";

<Sparkline data={[3, 8, 5, 12, 9]} showArea ariaLabel="Revenue trend" />
\`\`\`

A dependency-free inline SVG line chart. Without \`ariaLabel\` it is treated as
decorative (\`aria-hidden\`), which is the right default next to a visible value.

        `,
      },
    },
  },
  args: {
    data: [4, 7, 5, 11, 9, 14, 12, 18],
    width: 120,
    height: 32,
    strokeWidth: 1.5,
    showArea: false,
    responsive: false,
    ariaLabel: "Revenue trend",
  },
  argTypes: {
    data: { control: "object" },
    color: { control: "color" },
  },
} satisfies Meta<SparklineProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const WithArea: Story = {
  args: { showArea: true, width: 180, height: 48 },
};

export const InsideStatCard: Story = {
  render: () => (
    <StatCard
      label="Revenue"
      value="$1.2M"
      delta="+12.4%"
      trend="up"
      description="vs. last quarter"
      footer={
        <Sparkline
          data={[4, 7, 5, 11, 9, 14, 12, 18]}
          showArea
          width={220}
          height={40}
          responsive
        />
      }
    />
  ),
};
