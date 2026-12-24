import type { Meta, StoryObj } from "@storybook/react-vite";
import { Box } from "components/layout";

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

const meta = {
  title: "Components/Combobox",
  component: Combobox,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
An input with a filtered list of options.

Follows the ARIA combobox pattern with active-descendant highlighting. Use
\`shouldFilter={false}\` with \`onInputChange\` for async search. The menu
animates in on open (in both inline and portal modes; disabled with
\`prefers-reduced-motion\`), and \`errorText\` is rendered below the input
when closed — it implies \`invalid\` and hides while the menu is open.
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
    emptyText: "No results",
    errorText: "",
    loadingText: "Loading...",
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
    emptyText: {
      description: "Message rendered when there are no options to display.",
      control: { type: "text" },
    },
    errorText: {
      description:
        "Validation message rendered below the input when closed. Implies the invalid state.",
      control: { type: "text" },
    },
    loadingText: {
      description: "Message rendered when the options are loading.",
      control: { type: "text" },
    },
  },
  render: function Render(args) {
    return (
      <Box style={{ width: "100%", minHeight: "320px" }}>
        <Combobox {...args} />
      </Box>
    );
  },
} satisfies Meta<ComboboxProps<string>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
