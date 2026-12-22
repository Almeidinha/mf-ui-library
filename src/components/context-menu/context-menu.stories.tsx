import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconMinor } from "components/icon";
import { Body } from "components/typography";
import { Borders, Surface } from "foundation/colors";
import { Radii } from "foundation/radii";
import { Padding } from "foundation/spacing";
import styled from "styled-components";

import { ContextMenu, ContextMenuProps } from "./context-menu";

const TriggerArea = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 320px;
  min-height: 140px;
  padding: ${Padding.l};
  border: 1px dashed ${Borders.Default.Default};
  border-radius: ${Radii.md};
  background: ${Surface.Default.Muted};
  text-align: center;
  user-select: none;
`;

const meta = {
  title: "Components/ContextMenu",
  component: ContextMenu,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { ContextMenu } from "@almeidinha/mf-ui/context-menu";

<ContextMenu
  items={[
    { label: "Rename", onClick: rename },
    { label: "Duplicate", onClick: duplicate },
    { separator: true },
    { label: "Delete", onClick: remove, destructive: true },
  ]}
>
  <ReportCard />
</ContextMenu>
\`\`\`

Right-click anywhere in the trigger area, or press the Context Menu key /
Shift+F10 while focus is inside it. Items support icons, disabled and
destructive states, and separators. Escape closes the menu and restores focus.

        `,
      },
    },
  },
  args: {
    items: [
      { label: "Rename", icon: <IconMinor.Pen />, onClick: () => undefined },
      {
        label: "Duplicate",
        icon: <IconMinor.Clone />,
        onClick: () => undefined,
      },
      { separator: true },
      { label: "Archive", onClick: () => undefined, disabled: true },
      { label: "Delete", onClick: () => undefined, destructive: true },
    ],
    placement: "bottom-start",
    menuLabel: "Context menu",
    disabled: false,
  },
  argTypes: {
    items: { control: "object" },
    children: { control: false },
    onOpenChange: { control: false },
  },
} satisfies Meta<ContextMenuProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  render: (args) => (
    <ContextMenu {...args}>
      <TriggerArea>
        <Body>Right-click here (or press Shift+F10)</Body>
      </TriggerArea>
    </ContextMenu>
  ),
};

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => (
    <ContextMenu {...args}>
      <TriggerArea>
        <Body>The menu is disabled for this area</Body>
      </TriggerArea>
    </ContextMenu>
  ),
};
