import { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/internal/preview-api";

import { InputCheckbox, InputCheckboxProps } from "./input-checkbox";

const meta = {
  title: "Components/InputCheckbox",
  component: InputCheckbox,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
A checkbox with a visible label, wrapping the Checkbox component. Use
\`fullWidth\` to stretch it.
        `,
      },
    },
  },
  args: {
    label: "Checkbox label",
    error: false,
    errorText: "",
    disabled: false,
    indeterminate: false,
    fullWidth: true,
  },
  argTypes: {
    label: {
      description: "Visible text rendered next to the checkbox control.",
      table: {
        category: "Content",
        defaultValue: {
          summary: "Checkbox label",
        },
      },
    },
    checked: {
      description: "Controlled checked state for the underlying checkbox.",
      table: {
        category: "Controlled state",
        defaultValue: {
          summary: "undefined",
        },
      },
    },
    error: {
      description: "Applies the error presentation to the checkbox field.",
      table: {
        category: "State",
        defaultValue: {
          summary: "false",
        },
      },
    },
    errorText: {
      description:
        "Validation message rendered below the checkbox. Implies the error state.",
      control: "text",
      table: {
        category: "State",
        defaultValue: {
          summary: "",
        },
      },
    },
    fullWidth: {
      description: "Stretches the checkbox row to the container width.",
      control: "boolean",
      table: {
        category: "Layout",
        defaultValue: {
          summary: "true",
        },
      },
    },
    disabled: {
      description: "Disables the checkbox and prevents user interaction.",
      table: {
        category: "State",
        defaultValue: {
          summary: "false",
        },
      },
    },
    indeterminate: {
      description: "Displays the checkbox in an indeterminate mixed state.",
      table: {
        category: "State",
        defaultValue: {
          summary: "false",
        },
      },
    },
    onChange: {
      description: "Called when the checked state changes.",
      table: {
        category: "Events",
        defaultValue: {
          summary: "undefined",
        },
      },
    },
  },
  render: function Render(args) {
    const [{ checked }, updateArgs] = useArgs<InputCheckboxProps>();
    return (
      <InputCheckbox
        onChange={(val: boolean | undefined) => updateArgs({ checked: val })}
        checked={checked}
        {...args}
      />
    );
  },
} satisfies Meta<typeof InputCheckbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
