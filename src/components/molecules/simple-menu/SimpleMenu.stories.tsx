import type { Meta, StoryObj } from "@storybook/react-vite";
import { Flex } from "components/layout";
import { Button } from "components/molecules/button";
import { Gap } from "foundation/spacing";
import { useRef } from "react";

import {
  SimpleMenu,
  SimpleMenuItem,
  SimpleMenuProps,
  useSimpleMenuState,
} from "./index";

function DemoMenu(args: SimpleMenuProps) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const { clickOutsideRef, isOpen, onItemSelect, toggle, close } =
    useSimpleMenuState({
      closeOnItemSelect: true,
    });

  return (
    <Flex ref={clickOutsideRef} column gap={Gap.s} style={{ minHeight: 120 }}>
      <div style={{ position: "relative", width: "fit-content" }}>
        <Button
          ref={triggerRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={isOpen}
          onClick={toggle}
        >
          Toggle menu
        </Button>

        <SimpleMenu
          {...args}
          open={isOpen}
          anchorRef={triggerRef}
          onClose={close}
        >
          <SimpleMenuItem onClick={onItemSelect}>Open profile</SimpleMenuItem>
          <SimpleMenuItem onClick={onItemSelect}>Duplicate</SimpleMenuItem>
          <SimpleMenuItem destructive onClick={onItemSelect}>
            Delete
          </SimpleMenuItem>
        </SimpleMenu>
      </div>
    </Flex>
  );
}

const meta: Meta<SimpleMenuProps> = {
  title: "Components/SimpleMenu",
  component: SimpleMenu,
  parameters: {
    layout: "centered",
  },
  args: {
    usePortal: true,
    width: 240,
    offset: 4,
    position: "bottom-end",
    zIndex: 2000,
  },
  argTypes: {
    anchorRef: { control: false, table: { disable: true } },
    onClose: { control: false, table: { disable: true } },
    open: { control: false, table: { disable: true } },
    position: {
      control: { type: "select" },
      options: ["bottom-end", "bottom-start", "top-end", "top-start"],
      description: "Preferred menu placement relative to the trigger.",
      table: {
        category: "Layout",
        defaultValue: { summary: "bottom-end" },
      },
    },
    usePortal: {
      description:
        "Renders the menu in a portal anchored to the trigger, escaping overflow clipping and flipping at viewport edges. Defaults to true; when no anchorRef is given the menu falls back to inline rendering. Set false to render inline (absolutely positioned against the nearest positioned ancestor).",
      control: { type: "boolean" },
      table: {
        category: "Portal",
        defaultValue: { summary: "true" },
      },
    },
    width: {
      description: "Sets the rendered width in pixels or any CSS size.",
      table: {
        category: "Layout",
        defaultValue: { summary: "240" },
      },
    },
    offset: {
      description: "Distance in pixels between the trigger and the menu.",
      table: {
        category: "Layout",
        defaultValue: { summary: "4" },
      },
    },
    zIndex: {
      description: "Stacking order used by the menu surface.",
      table: {
        category: "Layout",
        defaultValue: { summary: "2000" },
      },
    },
  },
} satisfies Meta<SimpleMenuProps>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => <DemoMenu {...args} />,
};
