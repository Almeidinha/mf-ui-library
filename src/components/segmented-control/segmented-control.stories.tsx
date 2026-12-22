import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconMinor } from "components/icon";
import { Flex } from "components/layout";
import { Gap } from "foundation/spacing";

import { SegmentedControl, SegmentedControlProps } from "./segmented-control";

const options = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year", disabled: true },
];

const SegmentedDemo = (props: SegmentedControlProps<string>) => (
  <SegmentedControl {...props} />
);

const meta = {
  title: "Components/SegmentedControl",
  component: SegmentedDemo,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { SegmentedControl } from "@almeidinha/mf-ui/segmented-control";

<SegmentedControl
  aria-label="Period"
  options={[
    { value: "day", label: "Day" },
    { value: "week", label: "Week" },
  ]}
  defaultValue="day"
  onChange={(value) => console.log(value)}
/>
\`\`\`

Implements the ARIA radiogroup pattern: arrow keys move the selection (reversed in RTL), Home/End jump to the edges, and disabled options are skipped.
Roving tabindex keeps the group to a single tab stop.

        `,
      },
    },
  },
  args: {
    "aria-label": "Period",
    options,
    size: "medium",
    fullWidth: false,
    disabled: false,
    defaultValue: "day",
  },
  argTypes: {
    options: { control: "object" },
    onChange: { control: false },
    value: { control: false },
    size: {
      control: "inline-radio",
      options: ["small", "medium", "large"],
    },
  },
} satisfies Meta<SegmentedControlProps<string>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const WithIcons: Story = {
  args: {
    options: [
      { value: "day", label: "Day", icon: <IconMinor.Bars /> },
      { value: "week", label: "Week", icon: <IconMinor.Bars /> },
      { value: "month", label: "Month", icon: <IconMinor.Bars /> },
    ],
  },
};

export const Sizes: Story = {
  render: () => (
    <Flex column gap={Gap.s} align="flex-start">
      {(["small", "medium", "large"] as const).map((size) => (
        <SegmentedControl
          key={size}
          aria-label={`Period ${size}`}
          size={size}
          options={options}
          defaultValue="day"
        />
      ))}
    </Flex>
  ),
};

export const FullWidth: Story = {
  args: {
    fullWidth: true,
  },
};
