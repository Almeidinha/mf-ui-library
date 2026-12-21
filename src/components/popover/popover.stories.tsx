import type { Meta, StoryObj } from "@storybook/react-vite";
import { InputField } from "components/input-field";
import { Button } from "components/molecules/button";
import { Body, Label } from "components/typography";

import { Popover } from ".";
import type { PopoverProps } from "./popover";

function StoryPopover(props: Partial<PopoverProps>) {
  return (
    <Popover
      aria-label="Example popover"
      trigger={<Button outline>Open popover</Button>}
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
      {...props}
    />
  );
}

const meta = {
  title: "Components/Popover",
  component: StoryPopover,
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof StoryPopover>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const MatchTriggerWidth: Story = {
  args: {
    matchAnchorWidth: true,
    trigger: <Button outline>Same width as this button</Button>,
    content: <Body>This panel matches the trigger width.</Body>,
  },
};

export const TopPlacement: Story = {
  args: {
    placement: "top-start",
  },
};
