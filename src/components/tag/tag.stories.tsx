import type { Meta, StoryObj } from "@storybook/react-vite";

import { Tag } from "./tag";

const meta = {
  title: "Components/Tag",
  component: Tag,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
Compact label for categories, filters and selections.

\`\`\`tsx
import { Tag } from "@almeidinha/mf-ui/tag";

<Tag>Revenue</Tag>
<Tag closable onClose={remove}>Draft</Tag>
\`\`\`

Props: \`closable\`, \`disabled\`, \`onClick\`, \`onClose\`, \`closeLabel\` and \`className\`.
When \`onClick\` is provided the tag becomes a keyboard-focusable button
(Enter/Space activate); without it the tag is plain text. The close
button is always a real button.
        `,
      },
    },
  },
  tags: ["autodocs"],
  args: {
    closable: false,
    disabled: false,
    children: "This is My TAG!",
  },
  argTypes: {
    children: {
      description: "Content rendered inside the tag.",
      control: { type: "text" },
      table: {
        category: "Content",
        defaultValue: {
          summary: "This is My TAG!",
        },
      },
    },
    closable: {
      description: "Adds a close affordance to the tag.",
      control: { type: "boolean" },
      table: {
        category: "Behavior",
        defaultValue: {
          summary: "false",
        },
      },
    },
    disabled: {
      description: "Disables the tag and prevents interaction.",
      control: { type: "boolean" },
      table: {
        category: "State",
        defaultValue: {
          summary: "false",
        },
      },
    },
    closeLabel: {
      description:
        'Accessible label for the close button. Defaults to "Remove tag"; pass a tag-specific name when several closable tags are on screen.',
      control: { type: "text" },
      table: {
        category: "Content",
        defaultValue: {
          summary: "Remove tag",
        },
      },
    },
    className: {
      description: "Additional class name applied to the tag root.",
      control: { type: "text" },
      table: {
        category: "Appearance",
        defaultValue: {
          summary: "undefined",
        },
      },
    },
    onClick: {
      description:
        "Called when the tag is clicked. Providing it makes the tag a keyboard-focusable button (Enter/Space activate).",
      control: false,
      table: {
        category: "Events",
        disable: true,
      },
    },
    onClose: {
      description: "Called when the close action is triggered.",
      control: false,
      table: {
        category: "Events",
        disable: true,
      },
    },
  },
  render: (args) => <Tag {...args} />,
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
