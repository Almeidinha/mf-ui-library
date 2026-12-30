import type { Meta, StoryObj } from "@storybook/react-vite";

import { ProgressBar } from "./progress-bar";

const meta = {
  title: "Components/ProgressBar",
  component: ProgressBar,
  parameters: {
    docs: {
      description: {
        component: `
Shows completion of a task. Provide \`progress\` (0-100); \`pulse\` adds motion
while it is incomplete. Give it an \`aria-label\` when no visible label is
nearby.
        `,
      },
    },
  },
  args: {
    progress: 50,
    size: "small",
    pulse: false,
    "aria-label": "Progress bar example",
  },
  argTypes: {
    size: {
      description: "Sets the visual thickness of the progress bar.",
      table: {
        category: "Appearance",
        defaultValue: { summary: "small" },
        type: { summary: '"small" | "medium" | "large"' },
      },
      control: { type: "radio" },
      options: ["small", "medium", "large"],
    },
    progress: {
      description: "Current progress percentage from 0 to 100.",
      control: { type: "range", min: 0, max: 100 },
      table: {
        category: "Behavior",
        defaultValue: { summary: "50" },
      },
    },
    pulse: {
      description: "Adds a pulsing animation to indicate ongoing activity.",
      table: {
        category: "Appearance",
        defaultValue: { summary: "false" },
      },
    },
    "aria-label": {
      description: "Accessible label announced for the progress bar.",
      table: {
        category: "Accessibility",
        defaultValue: { summary: "Progress bar example" },
      },
    },
  },
  render: function Render(args) {
    return <ProgressBar {...args} />;
  },
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
