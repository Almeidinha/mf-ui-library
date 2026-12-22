import type { Meta, StoryObj } from "@storybook/react-vite";

import { CopyButton, CopyButtonProps } from "./copy-button";

const meta = {
  title: "Components/CopyButton",
  component: CopyButton,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { CopyButton } from "@almeidinha/mf-ui/copy-button";

<CopyButton value="pnpm add @almeidinha/mf-ui" />
\`\`\`

Uses the async clipboard API with a fallback for older environments, shows a
check for \`timeout\` ms after copying and reports failures through \`onError\`.

        `,
      },
    },
  },
  args: {
    value: "pnpm add @almeidinha/mf-ui",
    copiedLabel: "Copied",
    timeout: 1500,
    disabled: false,
    size: "medium",
    variant: "basic",
  },
  argTypes: {
    value: { control: "text" },
    onCopy: { control: false },
    onError: { control: false },
    size: { control: "inline-radio", options: ["small", "medium", "large"] },
    variant: {
      control: "select",
      options: [
        "basic",
        "primary",
        "destructive",
        "destructive-primary",
        "outline",
        "plain",
        "subtle",
        "plain-subtle",
      ],
    },
  },
} satisfies Meta<CopyButtonProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const WithLabel: Story = {
  args: { label: "Copy install command" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
