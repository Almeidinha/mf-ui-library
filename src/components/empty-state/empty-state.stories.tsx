import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconMinor } from "components/icon";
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
} satisfies Meta<EmptyStateProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  render: (args) => (
    <EmptyState
      {...args}
      action={<Button variant="primary">New report</Button>}
    />
  ),
};

export const WithIcon: Story = {
  args: { title: "No results found" },
  render: (args) => (
    <EmptyState
      {...args}
      description="Try a different search term or clear the filters."
      icon={<IconMinor.MagnifyingGlass />}
      action={<Button variant="outline">Clear filters</Button>}
    />
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 24, width: 520 }}>
      {(["small", "medium", "large"] as const).map((size) => (
        <EmptyState
          key={size}
          size={size}
          title={`${size} empty state`}
          description="Same component, different density."
          icon={<IconMinor.MagnifyingGlass />}
        />
      ))}
    </div>
  ),
};
