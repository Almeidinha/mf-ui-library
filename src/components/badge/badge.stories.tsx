import type { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";

import { Badge } from "./badge";

type Variant = "neutral" | "info" | "success" | "warning" | "critical";

type BadgeStoryArgs = React.ComponentProps<typeof Badge> & {
  variant: Variant;
};

const meta: Meta<BadgeStoryArgs> = {
  title: "Components/Badge",
  component: Badge,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
A small status or count label. Pick a tone with the type flags (\`info\`,
\`success\`, \`warning\`, \`critical\`, \`neutral\`).
        `,
      },
    },
  },
  args: { children: "Badge", variant: "neutral" },
  argTypes: {
    children: {
      description: "Text content rendered inside the badge.",
      table: {
        category: "Content",
        defaultValue: {
          summary: "Badge",
        },
      },
    },
    variant: {
      description: "Selects the semantic badge style used for this preview.",
      control: { type: "select" },
      options: ["neutral", "info", "success", "warning", "critical"],
      table: {
        category: "Appearance",
        defaultValue: {
          summary: "neutral",
        },
      },
    },
  },
} satisfies Meta<BadgeStoryArgs>;

export default meta;
type Story = StoryObj<BadgeStoryArgs>;

export const Docs: Story = {
  parameters: {
    previewTabs: { canvas: { hidden: true } },
  },
  render: ({ ...args }) => (
    <Badge {...args} {...{ [args.variant]: true }}>
      {args.children}
    </Badge>
  ),
};
