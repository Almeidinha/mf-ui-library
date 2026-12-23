import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconMinor } from "components/icon";
import { Tag } from "components/tag";

import { List, ListProps } from "./list";

const meta = {
  title: "Components/List",
  component: List,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { List } from "@almeidinha/mf-ui/list";

<List aria-label="Reports">
  <List.Item primary="Q4 revenue" secondary="Updated 2h ago" />
  <List.Item primary="Churn" onClick={openChurn} />
</List>
\`\`\`

\`List.Item\` supports leading/trailing slots, secondary text, a selected
state and click handling. Children of an item render under the secondary text.

        `,
      },
    },
  },
  args: {
    dense: false,
    dividers: false,
    "aria-label": "Reports",
  },
  argTypes: {
    children: { control: false },
  },
} satisfies Meta<ListProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  render: (args) => (
    <div style={{ width: "100%", maxWidth: 360 }}>
      <List {...args}>
        <List.Item
          primary="Q4 revenue"
          secondary="Updated 2 hours ago"
          leading={<IconMinor.ChartPieSimple />}
          trailing={<Tag>Draft</Tag>}
        />
        <List.Item
          primary="Churn by region"
          secondary="Updated yesterday"
          leading={<IconMinor.ChartPieSimple />}
        />
        <List.Item
          primary="Active users"
          secondary="Updated 3 days ago"
          leading={<IconMinor.User />}
          selected
        />
      </List>
    </div>
  ),
};

export const Clickable: Story = {
  render: (args) => (
    <div style={{ width: "100%", maxWidth: 360 }}>
      <List {...args}>
        <List.Item
          primary="Open report"
          secondary="Click to view"
          leading={<IconMinor.FileLines />}
          trailing={<IconMinor.ChevronRightSolid />}
          onClick={() => undefined}
        />
        <List.Item
          primary="Duplicate report"
          leading={<IconMinor.Clone />}
          onClick={() => undefined}
        />
        <List.Item
          primary="Delete report"
          leading={<IconMinor.TrashCan />}
          onClick={() => undefined}
          disabled
        />
      </List>
    </div>
  ),
  args: { dividers: true },
};

export const Dense: Story = {
  args: { dense: true, dividers: true },
  render: (args) => (
    <div style={{ width: "100%", maxWidth: 360 }}>
      <List {...args}>
        <List.Item primary="Compact row" secondary="Dense spacing" />
        <List.Item primary="Another compact row" secondary="Dense spacing" />
        <List.Item primary="One more row" secondary="Dense spacing" />
      </List>
    </div>
  ),
};
