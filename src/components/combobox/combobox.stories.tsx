import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tag } from "components/tag";

import { Combobox, ComboboxOption, ComboboxProps } from "./combobox";

type Fruit = ComboboxOption<string>;

const options: Fruit[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "blueberry", label: "Blueberry" },
  { value: "cherry", label: "Cherry", disabled: true },
  { value: "grape", label: "Grape" },
  { value: "mango", label: "Mango" },
  { value: "orange", label: "Orange" },
  { value: "strawberry", label: "Strawberry" },
];

const ComboboxDemo = (props: ComboboxProps<string>) => <Combobox {...props} />;

const meta = {
  title: "Components/Combobox",
  component: ComboboxDemo,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
An input with a filtered list of options.

\`\`\`tsx
<Combobox label="Fruit" options={options} onChange={setValue} />
\`\`\`

Follows the ARIA combobox pattern with active-descendant highlighting. Use
\`shouldFilter={false}\` with \`onInputChange\` for async search.
        `,
      },
    },
  },
  args: {
    label: "Fruit",
    options,
    placeholder: "Search fruit...",
    disabled: false,
    invalid: false,
    loading: false,
    clearable: false,
  },
  argTypes: {
    options: { control: false },
    onChange: { control: false },
    onInputChange: { control: false },
    renderOption: { control: false },
    value: { control: false },
    defaultValue: { control: false },
    filter: { control: false },
    getOptionKey: { control: false },
  },
} satisfies Meta<ComboboxProps<string>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  render: (args) => <ComboboxDemo {...args} />,
};

export const CustomOption: Story = {
  render: (args) => (
    <ComboboxDemo
      {...args}
      renderOption={(option) => (
        <span
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            width: "100%",
          }}
        >
          {option.label}
          <Tag>{String(option.value).slice(0, 3).toUpperCase()}</Tag>
        </span>
      )}
    />
  ),
};
