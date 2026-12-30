import { Meta, StoryObj } from "@storybook/react-vite";
import { Flex } from "components/layout";
import { Label } from "components/typography";
import { Gap } from "foundation/spacing";
import { useArgs } from "storybook/internal/preview-api";

import { RadioButton, RadioButtonProps } from "./radio-button";

const meta = {
  title: "Components/RadioButton",
  component: RadioButton,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
A single radio input. Give a group of radios the same \`name\`, or use
\`ChoiceList\` for a managed group.

The story renders both usage modes side by side: the uncontrolled group
(two options sharing a \`name\` — the browser manages checked state and
switching options when one is clicked; omit \`checked\`) and the
controlled radio (\`checked\` held in story state and updated on change).
Passing \`checked\` without an \`onChange\` that updates it freezes the
radio, which is why the controlled example wires \`onChange\` back to
the \`checked\` arg.
        `,
      },
    },
  },
  args: {
    label: "Radio Button label",
    disabled: false,
    error: false,
    errorText: "",
    checked: false,
    readOnly: false,
    name: "",
    onChange: undefined,
  },
  argTypes: {
    label: {
      table: {
        category: "Content",
        defaultValue: {
          summary: "Radio Button label",
        },
      },
      description: "Visible label rendered next to the radio button.",
    },
    error: {
      description: "Applies error styling to the radio control.",
      control: "boolean",
      table: {
        category: "State",
        defaultValue: { summary: "false" },
      },
    },
    errorText: {
      description:
        "Validation message rendered below the radio. Implies the error styling.",
      control: "text",
      table: {
        category: "State",
        defaultValue: { summary: "undefined" },
      },
    },
    checked: {
      description: "Controlled checked state for the radio button.",
      table: {
        category: "Controlled state",
        defaultValue: { summary: "undefined" },
      },
    },
    disabled: {
      description: "Disables the radio button and prevents interaction.",
      table: {
        category: "State",
        defaultValue: { summary: "false" },
      },
    },
    readOnly: {
      description: "Prevents changes while preserving the rendered state.",
      table: {
        category: "State",
        defaultValue: { summary: "false" },
      },
    },
    name: {
      description: "Radio group name used to associate related radio buttons.",
      table: {
        category: "Behavior",
        defaultValue: { summary: "" },
      },
    },
    onChange: {
      description: "Called when the selected state changes.",
      table: {
        category: "Events",
        defaultValue: { summary: "undefined" },
      },
    },
  },
  render: function Render(args) {
    const [{ checked }, updateArgs] = useArgs<RadioButtonProps>();
    const {
      checked: _checked,
      onChange: _onChange,
      defaultChecked: _defaultChecked,
      name,
      ...rest
    } = args;
    const uncontrolledName = name
      ? `${name}-uncontrolled`
      : "radio-uncontrolled";
    const controlledName = name ? `${name}-controlled` : "radio-controlled";
    const secondUncontrolledLabel =
      typeof rest.label === "string" ? `${rest.label} 2` : rest.label;

    return (
      <Flex column gap={Gap.xl}>
        <Flex column gap={Gap.xs}>
          <Label strong>Uncontrolled</Label>
          <RadioButton {...rest} name={uncontrolledName} />
          <RadioButton
            {...rest}
            label={secondUncontrolledLabel}
            name={uncontrolledName}
          />
        </Flex>
        <Flex column gap={Gap.xs}>
          <Label strong>Controlled</Label>
          <RadioButton
            {...rest}
            name={controlledName}
            checked={checked}
            onChange={(event) => updateArgs({ checked: event.target.checked })}
          />
        </Flex>
      </Flex>
    );
  },
} satisfies Meta<typeof RadioButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
