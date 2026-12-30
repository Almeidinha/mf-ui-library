import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/internal/preview-api";

import { ChoiceList, IOptionGroup } from "./choice-list";

const meta = {
  title: "Components/ChoiceList",
  component: ChoiceList,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
A radio list for choosing a single option.

Options accept the RadioButton props, and \`name\` groups multiple instances so
they don't affect each other. Validation errors belong to the group: set
\`errorText\` for a group-level message (rendered once below the list and
wired to every radio) instead of repeating it on each option. See the
controls below.
        `,
      },
    },
  },
  args: {
    direction: "vertical",
    name: "Choose your favorite fruit",
    options: [
      { label: "Apple", value: "apple" },
      { label: "Banana", value: "banana" },
      { label: "Cherry", value: "cherry" },
    ],
    selected: "banana",
    onChange: (value: string) => void value,
    error: false,
    errorText: "",
    "aria-label": "Favorite fruit",
  },
  argTypes: {
    direction: {
      description: "Arranges the radio options vertically or horizontally.",
      table: {
        defaultValue: { summary: "vertical" },
      },
    },
    options: {
      description: "Options rendered inside the choice list.",
      table: {
        defaultValue: { summary: "3 demo options" },
      },
    },
    selected: {
      description: "Controlled selected option value.",
      table: {
        defaultValue: { summary: "banana" },
      },
    },
    name: {
      description: "Radio group name used to link the options together.",
      table: {
        defaultValue: { summary: "Choose your favorite fruit" },
      },
    },
    onChange: {
      description: "Called when the selected option changes.",
      table: {
        defaultValue: { summary: "undefined" },
      },
    },
    error: {
      description: "Applies error styling to every radio in the group.",
      control: "boolean",
      table: {
        category: "State",
        defaultValue: { summary: "false" },
      },
    },
    errorText: {
      description:
        "Group-level validation message rendered below the list. Implies error styling.",
      control: "text",
      table: {
        category: "State",
        defaultValue: { summary: '""' },
      },
    },
    "aria-label": {
      description: "Accessible name for the radio group.",
      control: "text",
      table: {
        category: "Accessibility",
        defaultValue: { summary: "Favorite fruit" },
      },
    },
  },
  render: function Render(args) {
    const [{ selected }, updateArgs] = useArgs<IOptionGroup>();
    return (
      <ChoiceList
        {...args}
        selected={selected}
        onChange={(val) => updateArgs({ selected: val })}
      />
    );
  },
} satisfies Meta<typeof ChoiceList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
