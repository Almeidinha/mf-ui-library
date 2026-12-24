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
  width: 100%;
  max-width: 320px;
  min-width: 0;
  min-height: 140px;
  box-sizing: border-box;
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
Opens on right-click, or from the keyboard (Context Menu key / Shift+F10)
at the pointer or focused element. Items support icons, disabled and
destructive states and separators.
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
    disablePortal: false,
  },
  argTypes: {
    items: { control: "object" },
    children: { control: false },
    onOpenChange: { control: false },
    disabled: { control: "boolean" },
    placement: {
      control: { type: "select" },
      options: [
        "top-start",
        "top",
        "top-end",
        "right-start",
        "right",
        "bottom-start",
        "bottom",
        "bottom-end",
        "left-start",
        "left",
      ],
    },
    disablePortal: { control: "boolean" },
  },
  render: function Render(args) {
    return (
      <ContextMenu {...args}>
        <TriggerArea>
          <Body>Right click or press Shift+F10</Body>
        </TriggerArea>
      </ContextMenu>
    );
  },
} satisfies Meta<ContextMenuProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
