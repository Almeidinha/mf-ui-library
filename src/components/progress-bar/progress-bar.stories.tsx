import type { Meta, StoryObj } from "@storybook/react-vite";

import { ProgressBar } from "./progress-bar";

const meta = {
  title: "Components/ProgressBar",
  component: ProgressBar,
  parameters: {
    docs: {
      description: {
        component: `
The Progress Bar visually communicates the completion status of a task or process.
It indicates how much progress has been made and how much remains until completion.

Use the size option to adjust the visual weight of the progress bar when different levels of emphasis or layout density are required.
---

## How to use

\`\`\`tsx
import { ProgressBar } from './index'

<ProgressBar
  progress={40}
>
  <Body>Modal text</Body>
</ProgressBar>
\`\`\`

---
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
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  render: (args) => <ProgressBar {...args} />,
};
