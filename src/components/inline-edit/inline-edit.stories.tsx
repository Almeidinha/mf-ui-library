import type { Meta, StoryObj } from "@storybook/react-vite";

import { InlineEdit, InlineEditProps } from "./inline-edit";

const meta = {
  title: "Components/InlineEdit",
  component: InlineEdit,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { InlineEdit } from "@almeidinha/mf-ui/inline-edit";

<InlineEdit
  value={name}
  label="Report name"
  onSave={(next) => api.rename(next)}
/>
\`\`\`

Enter saves, Escape cancels, and moving focus out of the editor cancels.
\`validate\` can block saving with an error message; an async \`onSave\` keeps the
editor in a disabled state until it settles and shows a thrown error.

        `,
      },
    },
  },
  args: {
    value: "Quarterly revenue report",
    label: "Report name",
    placeholder: "Enter a name",
    disabled: false,
  },
  argTypes: {
    onSave: { control: false },
    onCancel: { control: false },
    validate: { control: false },
  },
} satisfies Meta<InlineEditProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const WithValidation: Story = {
  args: {
    validate: (next) =>
      next.length < 3 ? "Name must be at least 3 characters" : undefined,
  },
};

export const AsyncSave: Story = {
  args: {
    onSave: async () => {
      await new Promise((resolve) => setTimeout(resolve, 800));
    },
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};
