import { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/internal/preview-api";

import { Checkbox, CheckboxProps } from "./index";

const meta = {
  title: "Components/Checkbox",
  component: Checkbox,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
A checkbox input with an optional error state and error text.

\`Checkbox\` and \`CheckboxV2\` are the same component: it supports \`defaultChecked\` and a three-state \`indeterminate\` cycle.
        `,
      },
    },
  },
  args: {
    disabled: false,
    error: false,
    indeterminate: false,
    checked: false,
    label: "I agree to the terms and conditions",
    errorText: "",
  },
  argTypes: {
    checked: {
      description: "Controlled checked state of the checkbox.",
      table: {
        category: "Controlled state",
        defaultValue: {
          summary: "false",
        },
      },
    },
    disabled: {
      description: "Disables the checkbox and prevents interaction.",
      table: {
        category: "State",
        defaultValue: {
          summary: "false",
        },
      },
    },
    error: {
      description: "Applies an error style to the checkbox control.",
      table: {
        category: "State",
        defaultValue: {
          summary: "false",
        },
      },
    },
    errorText: {
      description:
        "Validation message rendered below the checkbox. Implies the error style.",
      control: "text",
      table: {
        category: "State",
        defaultValue: {
          summary: "undefined",
        },
      },
    },
    indeterminate: {
      description: "Displays the checkbox in an indeterminate mixed state.",
      control: "boolean",
      table: {
        category: "State",
        defaultValue: {
          summary: "false",
        },
      },
    },
    readOnly: {
      description: "Prevents changes while preserving the rendered state.",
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
    label: {
      description: "Text label displayed next to the checkbox.",
      table: {
        category: "Content",
        defaultValue: {
          summary: "undefined",
        },
      },
    },
  },
  render: function Render(args) {
    const [{ checked }, updateArgs] = useArgs<CheckboxProps<boolean>>();

    const handleChange = (nextChecked: boolean | undefined) => {
      updateArgs({ checked: nextChecked });
    };
    return (
      <Checkbox
        {...args}
        aria-labelledby="terms-and-conditions-label"
        checked={checked}
        onChange={handleChange}
      />
    );
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
