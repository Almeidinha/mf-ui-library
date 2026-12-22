import type { Meta, StoryObj } from "@storybook/react-vite";
import { Sparkline } from "components/sparkline";
import { StatCard } from "components/stat-card";
import { Heading4 } from "components/typography";
import { Borders, Surface } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Gap, Padding } from "foundation/spacing";
import styled from "styled-components";

import { DashboardGrid, DashboardGridProps } from "./dashboard-grid";

const Panel = styled.div`
  height: 100%;
  box-sizing: border-box;
  padding: ${Padding.m};
  border: 1px solid ${Borders.Default.Muted};
  border-radius: ${Radii.md};
  background: ${Surface.Default.Default};
`;

const meta = {
  title: "Components/DashboardGrid",
  component: DashboardGrid,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { DashboardGrid } from "@almeidinha/mf-ui/dashboard-grid";

<DashboardGrid columns={{ xs: 1, md: 12 }} gap={Gap.m}>
  <DashboardGrid.Item span={{ xs: 1, md: 3 }}>KPI</DashboardGrid.Item>
  <DashboardGrid.Item span={{ xs: 1, md: 9 }}>Chart</DashboardGrid.Item>
</DashboardGrid>
\`\`\`

A 12-column dashboard grid. \`columns\` and \`span\` accept a number or a
per-breakpoint map (\`xs\` is the base, \`sm\`, \`md\`, \`lg\`, \`xl\` are min-width
overrides). Use \`rowHeight\` for fixed rows and \`DashboardGrid.Item\` for children.

        `,
      },
    },
  },
  args: {
    columns: { xs: 1, md: 12 },
    gap: Gap.m,
  },
  argTypes: {
    columns: { control: "object" },
    gap: { control: "select", options: Object.values(Gap) },
    children: { control: false },
    rowHeight: { control: "number" },
  },
} satisfies Meta<DashboardGridProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  render: (args) => (
    <DashboardGrid {...args}>
      <DashboardGrid.Item span={{ xs: 1, md: 3 }}>
        <StatCard
          label="Revenue"
          value="$1.2M"
          delta="+12.4%"
          trend="up"
          description="vs. last quarter"
        />
      </DashboardGrid.Item>
      <DashboardGrid.Item span={{ xs: 1, md: 3 }}>
        <StatCard
          label="Active users"
          value="18,204"
          delta="+3.1%"
          trend="up"
          description="last 30 days"
        />
      </DashboardGrid.Item>
      <DashboardGrid.Item span={{ xs: 1, md: 3 }}>
        <StatCard
          label="Churn"
          value="2.4%"
          delta="+0.3%"
          trend="up"
          positiveTrend="down"
          description="vs. last month"
        />
      </DashboardGrid.Item>
      <DashboardGrid.Item span={{ xs: 1, md: 3 }}>
        <StatCard
          label="Latency"
          value="184ms"
          delta="0"
          trend="flat"
          description="p95, last hour"
        />
      </DashboardGrid.Item>

      <DashboardGrid.Item span={{ xs: 1, md: 8 }} rowSpan={2}>
        <Panel>
          <Heading4>Revenue over time</Heading4>
          <Sparkline
            data={[4, 7, 5, 11, 9, 14, 12, 18]}
            width={640}
            height={120}
            showArea
            responsive
          />
        </Panel>
      </DashboardGrid.Item>

      <DashboardGrid.Item span={{ xs: 1, md: 4 }}>
        <Panel>
          <Heading4>Filters</Heading4>
          <p>Saved views, date range and segments go here.</p>
        </Panel>
      </DashboardGrid.Item>

      <DashboardGrid.Item span={{ xs: 1, md: 4 }}>
        <Panel>
          <Heading4>Top regions</Heading4>
          <p>South America leads this quarter.</p>
        </Panel>
      </DashboardGrid.Item>

      <DashboardGrid.Item span={{ xs: 1, md: 12 }}>
        <Panel>
          <Heading4>Full-width table</Heading4>
          <p>Any content can span the full grid.</p>
        </Panel>
      </DashboardGrid.Item>
    </DashboardGrid>
  ),
};

export const FixedRows: Story = {
  args: {
    rowHeight: 120,
    gap: Gap.s,
  },
  render: (args) => (
    <DashboardGrid {...args}>
      <DashboardGrid.Item span={{ xs: 1, md: 4 }} rowSpan={2}>
        <Panel>Two rows tall</Panel>
      </DashboardGrid.Item>
      <DashboardGrid.Item span={{ xs: 1, md: 8 }}>
        <Panel>First row</Panel>
      </DashboardGrid.Item>
      <DashboardGrid.Item span={{ xs: 1, md: 8 }}>
        <Panel>Second row</Panel>
      </DashboardGrid.Item>
    </DashboardGrid>
  ),
};
