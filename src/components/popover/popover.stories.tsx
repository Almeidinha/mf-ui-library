import type { Meta, StoryObj } from "@storybook/react-vite";
import { InputField } from "components/input-field";
import { Button } from "components/molecules/button";
import { Body, Label } from "components/typography";
import { useArgs } from "storybook/internal/preview-api";

import { Popover, PopoverProps } from ".";

const meta: Meta<PopoverProps> = {
  title: "Components/Popover",
  component: Popover,
  parameters: {
    layout: "centered",
  },
  args: {
    content: undefined,
    trigger: undefined,
    closeOnOutsideClick: true,
    closeOnEscape: true,
    disabled: false,
    matchAnchorWidth: false,
    placement: "bottom-start",
    offset: 4,
    open: false,
  },
  argTypes: {
    disabled: {
      description: "Whether the popover is disabled.",
      control: { type: "boolean" },
      table: {
        defaultValue: { summary: "false" },
      },
    },
    matchAnchorWidth: {
      description:
        "Whether the popover panel should match the width of the trigger element.",
      control: { type: "boolean" },
      table: {
        defaultValue: { summary: "false" },
      },
    },
    placement: {
      description:
        "The preferred placement of the popover relative to the trigger element.",
      control: { type: "select" },
      options: [
        "top-start",
        "top",
        "top-end",
        "right-start",
        "right",
        "right-end",
        "bottom-start",
        "bottom",
        "bottom-end",
        "left-start",
        "left",
        "left-end",
      ],
      table: {
        defaultValue: { summary: "bottom-start" },
      },
    },
    offset: {
      description:
        "The distance in pixels between the popover panel and the trigger element.",
      control: { type: "number" },
      table: {
        defaultValue: { summary: "4" },
      },
    },
    open: {
      description:
        "Controls the open state of the popover. Use this prop for controlled behavior.",
      control: { type: "boolean" },
      table: {
        defaultValue: { summary: "false" },
      },
    },
    content: {
      description: "The content of the popover.",
      control: { type: "object" },
      table: {
        defaultValue: { summary: undefined },
      },
    },
    trigger: {
      description: "The trigger element for the popover.",
      control: { type: "object" },
      table: {
        defaultValue: { summary: undefined },
      },
    },
    closeOnOutsideClick: {
      description: "Whether the popover should close when clicking outside.",
      control: { type: "boolean" },
      table: {
        defaultValue: { summary: "true" },
      },
    },
    closeOnEscape: {
      description: "Whether the popover should close when pressing Escape.",
      control: { type: "boolean" },
      table: {
        defaultValue: { summary: "true" },
      },
    },
  },
  render: function Render(args) {
    // `open` is a controlled prop: hold it in story args and feed
    // onOpenChange back via updateArgs, otherwise the trigger click
    // toggles internal intent that the fixed `open: false` arg ignores.
    const [{ open }, updateArgs] = useArgs<PopoverProps>();
    const { open: _open, onOpenChange: _onOpenChange, ...rest } = args;

    return (
      <Popover
        aria-label="Example popover"
        {...rest}
        open={open}
        onOpenChange={(next) => updateArgs({ open: next })}
        content={
          <div style={{ display: "grid", gap: 12, width: 260 }}>
            <Label strong>Quick filter</Label>
            <InputField label="Project" placeholder="Type a project name" />
            <Body muted>Changes apply as soon as you close the panel.</Body>
            <Button primary small>
              Apply
            </Button>
          </div>
        }
        trigger={<Button variant="outline">Open popover</Button>}
      />
    );
  },
} satisfies Meta<PopoverProps>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
