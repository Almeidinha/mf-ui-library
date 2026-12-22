import type { Meta, StoryObj } from "@storybook/react-vite";

import { Rating, RatingProps } from "./rating";

const meta = {
  title: "Components/Rating",
  component: Rating,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { Rating } from "@almeidinha/mf-ui/rating";

<Rating label="Quality" defaultValue={3} onChange={(value) => save(value)} />
\`\`\`

A star rating built as an ARIA radiogroup: arrow keys move the selection
(reversed in RTL), Home/End jump to the edges. Use \`readOnly\` to display an
average, or \`max\` for a different scale.

        `,
      },
    },
  },
  args: {
    label: "Quality",
    defaultValue: 3,
    max: 5,
    size: "medium",
    readOnly: false,
    disabled: false,
  },
  argTypes: {
    onChange: { control: false },
    value: { control: "number" },
    size: { control: "inline-radio", options: ["small", "medium", "large"] },
  },
} satisfies Meta<RatingProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const ReadOnly: Story = {
  args: { readOnly: true, value: 4 },
};

export const Large: Story = {
  args: { size: "large", defaultValue: 5 },
};

export const Disabled: Story = {
  args: { disabled: true },
};
