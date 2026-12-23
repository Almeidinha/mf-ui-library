import type { Meta, StoryObj } from "@storybook/react-vite";
import { Flex } from "components/layout";
import { Button } from "components/molecules/button";
import { Body, Heading4 } from "components/typography";
import { Gap } from "foundation/spacing";

import { HoverCard, HoverCardProps } from "./hover-card";

const meta = {
  title: "Components/HoverCard",
  component: HoverCard,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { HoverCard } from "@almeidinha/mf-ui/hover-card";

<HoverCard content={<ProfilePreview />}>
  <Button variant="plain">Marcos Almeida</Button>
</HoverCard>
\`\`\`

Hover or focus the trigger to preview content without navigating.
Hover opens after \`openDelay\`; focus opens immediately. The card stays open
while the pointer is inside it, and Escape closes it.

        `,
      },
    },
  },
  args: {
    openDelay: 200,
    closeDelay: 150,
    placement: "bottom-start",
    disabled: false,
    content: (
      <Flex column gap={Gap.xxs} style={{ maxWidth: 260 }}>
        <Heading4 style={{ margin: 0 }}>Marcos Almeida</Heading4>
        <Body muted style={{ margin: 0 }}>
          Designer and engineer working on data-heavy interfaces.
        </Body>
        <a href="#profile">View profile</a>
      </Flex>
    ),
    children: <Button variant="outline">Hover me</Button>,
  },
  argTypes: {
    content: { control: false },
    children: { control: false },
    placement: { control: "select" },
    open: { control: false },
    onOpenChange: { control: false },
  },
} satisfies Meta<HoverCardProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const TextTrigger: Story = {
  args: {
    children: (
      <a
        href="#marcos"
        style={{ display: "inline-flex", alignItems: "center", minHeight: 32 }}
        onClick={(event) => event.preventDefault()}
      >
        @marcos
      </a>
    ),
  },
};
