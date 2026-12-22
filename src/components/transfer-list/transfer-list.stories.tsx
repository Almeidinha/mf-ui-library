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
Moves items between an available and a selected list with checkboxes,
select-all, search and double-click. \`value\` holds the selected items.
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
