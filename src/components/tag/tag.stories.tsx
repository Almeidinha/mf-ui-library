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
# Checkbox

Checkboxes are most commonly used to give users a way to make a range
of selections (zero, one, or multiple). They may also be used as a way to have users indicate they agree to specific terms and services.

## How to use

\`\`\`tsx

import { Tag } from './index'

<Tag>Label</Tag>
\`\`\`

### API

The available optional properties are as follows.

| Prop         | Type           | Description                                          |
| ------------ | -------------- | ---------------------------------------------------- |
| \`closable?\`  | \`boolean\`  | Add a close button to the tag                        |
| \`disabled?\`  | \`boolean\`  | Disabled the tag                                     |
| \`className?\` | \`string\`   | Add the class to the tag                             |
| \`onClick?\`   | \`function\` | Called when the close button is clicked              |
| \`onClose?\`   | \`function\` | Called when the close button is clicked              |

---

\`\`\`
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
