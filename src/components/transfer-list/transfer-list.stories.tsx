import type { Meta, StoryObj } from "@storybook/react-vite";

import { TransferList, TransferListProps } from "./transfer-list";

const items = [
  { value: "revenue", label: "Revenue" },
  { value: "cost", label: "Cost" },
  { value: "margin", label: "Margin" },
  { value: "users", label: "Active users" },
  { value: "sessions", label: "Sessions" },
  { value: "churn", label: "Churn rate", disabled: true },
];

const meta = {
  title: "Components/TransferList",
  component: TransferList,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { TransferList } from "@almeidinha/mf-ui/transfer-list";

<TransferList
  items={[
    { value: "revenue", label: "Revenue" },
    { value: "cost", label: "Cost" },
  ]}
  defaultValue={["revenue"]}
  onChange={(selected) => console.log(selected)}
/>
\`\`\`

\`value\` holds the items in the target list. Check items and use the arrows (or
double-click an item) to move them between lists. \`onChange\` receives both the
next target values and what moved.
Supports search, select-all, disabled items and a fully disabled state.

        `,
      },
    },
  },
  args: {
    items,
    defaultValue: ["users"],
    sourceTitle: "Available",
    targetTitle: "Selected",
    searchable: false,
    disabled: false,
    showCounts: true,
    height: 220,
  },
  argTypes: {
    items: { control: "object" },
    onChange: { control: false },
    value: { control: false },
    defaultValue: { control: "object" },
  },
} satisfies Meta<TransferListProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Searchable: Story = {
  args: { searchable: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};
