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

\`\`\`tsx
import { ChoiceList } from "@almeidinha/mf-ui";

<ChoiceList
  options={[{ id: "1", label: "Monthly", value: "monthly" }]}
  selected={selected}
  onChange={setSelected}
/>
\`\`\`

Options accept the RadioButton props, and \`name\` groups multiple instances so
they don't affect each other. See the controls below.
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
      control: false,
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
  },
} satisfies Meta<typeof ChoiceList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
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
  argTypes: {
    className: { control: false, table: { disable: true } },
    onChange: { control: false, table: { disable: true } },
  },
};
