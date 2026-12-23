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
  args: { children: "Badge", variant: "neutral", shape: "pill" },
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
    shape: {
      description: "Pill for labels, square for counts and single characters.",
      control: { type: "inline-radio" },
      options: ["pill", "square"],
      table: {
        category: "Appearance",
        defaultValue: { summary: "pill" },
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
  render: function Render(args) {
    return (
      <Badge {...args} {...{ [args.variant]: true }}>
        {args.children}
      </Badge>
    );
  },
} satisfies Meta<BadgeStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Shapes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <Badge neutral>Label</Badge>
      <Badge neutral shape="square">
        3
      </Badge>
      <Badge info shape="square">
        12
      </Badge>
      <Badge success shape="square">
        99+
      </Badge>
      <Badge critical shape="square" aria-label="2 errors">
        2
      </Badge>
    </div>
  ),
};
