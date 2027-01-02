import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/internal/preview-api";

import { Switch, SwitchProps } from "./switch";

const meta = {
  title: "Components/Switch",
  component: Switch,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
Switches allow users to toggle a setting on or off.
They are commonly used to control features, preferences, or system states that can be enabled or disabled.

---

## How to use

\`\`\`tsx
import { Switch } from "@almeidinha/mf-ui/switch";

<Switch label="Enable feature" helpText="This is a help text" />
\`\`\`

Extends \`HTMLAttributes<HTMLInputElement>\` (forwarded to the underlying
checkbox input; the ref forwards to that input too).

        `,
      },
    },
  },
  args: {
    label: "Enable feature",
    checked: true,
    disabled: false,
    helpText: "This is a help text",
  },
  argTypes: {
    checked: {
      description:
        "Controlled checked state. Omit for uncontrolled usage (see defaultChecked).",
      control: { type: "boolean" },
      table: {
        category: "State",
        defaultValue: { summary: "undefined" },
      },
    },
    defaultChecked: {
      description:
        "Initial checked state when uncontrolled. The story wires checked via onChange, so this has no visible effect here while checked is set.",
      control: { type: "boolean" },
      table: {
        category: "State",
        defaultValue: { summary: "undefined" },
      },
    },
    disabled: {
      description: "Disables the switch and prevents interaction.",
      control: { type: "boolean" },
      table: {
        category: "State",
        defaultValue: { summary: "false" },
      },
    },
    label: {
      description: "Visible label rendered next to the switch.",
      control: { type: "text" },
      table: {
        category: "Content",
        defaultValue: { summary: "undefined" },
      },
    },
    helpText: {
      description:
        "Supporting helper text shown below the label; wired to the input via aria-describedby.",
      control: { type: "text" },
      table: {
        category: "Content",
        defaultValue: { summary: "undefined" },
      },
    },
    name: {
      description: "Name applied to the underlying input element.",
      control: { type: "text" },
      table: {
        category: "Data",
        defaultValue: { summary: "undefined" },
      },
    },
    id: {
      description:
        "Optional id for the underlying input. Defaults to a generated id.",
      control: { type: "text" },
      table: {
        category: "Data",
        defaultValue: { summary: "useId()" },
      },
    },
    onChange: {
      description:
        "Called with the next checked state when the switch changes.",
      control: false,
      table: {
        category: "Events",
        disable: true,
      },
    },
  },
  render: function Render(args) {
    const [{ checked }, updateArgs] = useArgs<SwitchProps>();
    return (
      <Switch
        {...args}
        checked={checked}
        onChange={(newChecked) => updateArgs({ checked: newChecked })}
      />
    );
  },
} satisfies Meta<SwitchProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
