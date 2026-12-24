import { Meta, StoryObj } from "@storybook/react-vite";
import { Flex } from "components/layout";
import { Gap } from "foundation/spacing";

import { RadioButton } from "./radio-button";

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
        `,
      },
    },
  },
  args: {
    label: "Radio Button label",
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
        defaultValue: { summary: "undefined" },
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
} satisfies Meta<typeof RadioButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Radios: Story = {
  render: () => {
    return (
      <Flex column gap={Gap.xs}>
        <RadioButton name="radios" label="option 1" />
        <RadioButton name="radios" label="option 2" />
        <RadioButton name="radios" label="option 3" disabled />
        <RadioButton name="radios" label="option 4" readOnly />
      </Flex>
    );
  },
};
