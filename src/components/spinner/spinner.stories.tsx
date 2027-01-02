import type { Meta, StoryObj } from "@storybook/react-vite";
import { Flex } from "components/layout";

import { Spinner, SpinnerProps } from "./spinner";

const meta = {
  title: "Components/Spinner",
  component: Spinner,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
Spinners are used to notify users that their action is being processed.

## How to Use

\`\`\`tsx
import { Spinner } from "@almeidinha/mf-ui/spinner";

<Spinner />
\`\`\`

By default the spinner announces "Loading" via \`role="status"\`. Pass
\`label=""\` (or \`aria-hidden\`) to make it decorative when surrounding text
already conveys the loading state.
        `,
      },
    },
  },
  args: {
    size: "medium",
    label: "Loading",
    onPrimary: false,
    onCritical: false,
  },
  argTypes: {
    size: {
      description:
        "Spinner size. Takes precedence over the deprecated small/medium/large flags.",
      options: ["small", "medium", "large"],
      control: { type: "radio" },
      table: {
        category: "Appearance",
        defaultValue: {
          summary: "medium",
        },
      },
    },
    label: {
      description:
        'Accessible label announced via role="status". Empty string makes the spinner decorative (aria-hidden, no role).',
      control: { type: "text" },
      table: {
        category: "Content",
        defaultValue: {
          summary: "Loading",
        },
      },
    },
    onPrimary: {
      description:
        "Adjusts spinner contrast for use on primary surfaces. onCritical wins when both are set.",
      control: { type: "boolean" },
      table: {
        category: "Appearance",
        defaultValue: {
          summary: "false",
        },
      },
    },
    onCritical: {
      description:
        "Adjusts spinner contrast for use on critical surfaces. Wins over onPrimary.",
      control: { type: "boolean" },
      table: {
        category: "Appearance",
        defaultValue: {
          summary: "false",
        },
      },
    },
    small: { control: false, table: { disable: true } },
    medium: { control: false, table: { disable: true } },
    large: { control: false, table: { disable: true } },
  },
} satisfies Meta<SpinnerProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Flex style={{ height: 50, alignItems: "center" }}>
      <Spinner {...args} />
    </Flex>
  ),
};
