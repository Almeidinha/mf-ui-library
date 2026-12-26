import { Gap } from "@foundations";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Flex } from "components/layout";

import { Divider, DividerProps } from "./divider";

const meta = {
  title: "Components/Divider",
  component: Divider,
  parameters: {
    docs: {
      description: {
        component: `
---

## How to use

\`\`\`javascript
import { Divider } from './index'

<Divider />
\`\`\`

        `,
      },
    },
  },
  args: {
    muted: false,
    direction: "horizontal",
    width: undefined,
    height: undefined,
  },
  argTypes: {
    muted: {
      description:
        "Renders the divider with a softer, less prominent treatment.",
      table: {
        category: "Appearance",
        defaultValue: {
          summary: "false",
        },
      },
    },
    direction: {
      description:
        "Controls whether the divider is rendered horizontally or vertically.",
      control: "inline-radio",
      options: ["horizontal", "vertical"],
      table: {
        category: "Layout",
        defaultValue: {
          summary: "horizontal",
        },
      },
    },
    width: {
      description:
        "Optional explicit width. Defaults to full width for horizontal dividers and 1px for vertical ones.",
      table: {
        category: "Layout",
      },
    },
    height: {
      description:
        "Optional explicit height. Defaults to 1px for horizontal dividers and stretch for vertical ones.",
      table: {
        category: "Layout",
      },
    },
  },
  render: function Render(args) {
    if (args.direction === "vertical") {
      return (
        <Flex
          align="center"
          gap={Gap.m}
          style={{
            height: 120,
          }}
        >
          <span>Left</span>
          <Divider {...args} />
          <span>Right</span>
        </Flex>
      );
    }

    return <Divider {...args} />;
  },
} satisfies Meta<DividerProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
