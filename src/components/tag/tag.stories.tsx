import "components/layout";
import "foundation/spacing";
import "react";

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
import { Tag } from "@almeidinha/mf-ui";

<Tag>Revenue</Tag>
<Tag closable onClose={remove}>Draft</Tag>
\`\`\`

Props: \`closable\`, \`disabled\`, \`onClick\`, \`onClose\` and \`className\`.
        `,
      },
    },
  },
  tags: ["autodocs"],
  args: {
    closable: false,
    disabled: false,
    className: "",
    children: "This is My TAG!",
  },
  argTypes: {
    children: {
      description: "Content rendered inside the tag.",
      table: {
        category: "Content",
        defaultValue: {
          summary: "This is My TAG!",
        },
      },
    },
    closable: {
      description: "Adds a close affordance to the tag.",
      table: {
        category: "Behavior",
        defaultValue: {
          summary: "false",
        },
      },
    },
    disabled: {
      description: "Disables the tag and prevents interaction.",
      table: {
        category: "State",
        defaultValue: {
          summary: "false",
        },
      },
    },
    className: {
      description: "Additional class name applied to the tag root.",
      table: {
        category: "Appearance",
        defaultValue: {
          summary: '""',
        },
      },
    },
    onClick: {
      description: "Called when the tag is clicked.",
      table: {
        category: "Events",
        defaultValue: {
          summary: "undefined",
        },
      },
    },
    onClose: {
      description: "Called when the close action is triggered.",
      table: {
        category: "Events",
        defaultValue: {
          summary: "undefined",
        },
      },
    },
  },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Docs: Story = {
  render: (args) => <Tag {...args} color="red" />,
};
