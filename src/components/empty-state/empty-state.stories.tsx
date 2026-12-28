import "components/icon";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "components/molecules/button";

import { EmptyState, EmptyStateProps } from "./empty-state";

const meta = {
  title: "Components/EmptyState",
  component: EmptyState,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { EmptyState } from "@almeidinha/mf-ui/empty-state";

<EmptyState
  title="No reports yet"
  description="Create your first report to see it here."
  action={<Button variant="primary">New report</Button>}
/>
\`\`\`

Use it for empty tables, search results, inboxes and error-free "nothing here yet" screens.
Set \`live\` when the state appears after an async load so screen readers announce it.

        `,
      },
    },
  },
  args: {
    title: "No reports yet",
    description: "Create your first report to see it here.",
    size: "medium",
    live: false,
  },
  argTypes: {
    size: {
      description: "Controls padding, gap and icon size.",
      control: "inline-radio",
      options: ["small", "medium", "large"],
      table: { defaultValue: { summary: "medium" } },
    },
    icon: { control: false },
    action: { control: false },
    children: { control: false },
    live: {
      description: "Renders the state as a polite live region.",
      table: { defaultValue: { summary: "false" } },
    },
  },
  render: function Render(args) {
    return (
      <EmptyState
        {...args}
        action={<Button variant="primary">New report</Button>}
      />
    );
  },
} satisfies Meta<EmptyStateProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
