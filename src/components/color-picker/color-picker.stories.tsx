import type { Meta, StoryObj } from "@storybook/react-vite";

import { ColorPicker, ColorPickerProps } from "./color-picker";

const meta = {
  title: "Components/ColorPicker",
  component: ColorPicker,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
A swatch opens a popover with the native color input, a hex field and presets.
Values are normalized to uppercase hex; the hex field never commits an invalid
value. Controlled (\`value\`) and uncontrolled (\`defaultValue\`) values are supported.
When \`label\` is provided it is rendered above the swatch by default
(\`labelPosition: "top"\`), or beside it with \`labelPosition: "side"\`;
\`placement\` and \`offset\` are forwarded to the underlying popover.

        `,
      },
    },
  },
  args: {
    defaultValue: "#0792D4",
    disabled: false,
    label: "Brand color",
    labelPosition: "top",
    placement: "bottom-start",
    offset: 4,
  },
  argTypes: {
    onChange: { control: false },
    presets: { control: "object" },
    value: { control: false },
    placement: {
      description: "Preferred placement of the popover relative to the swatch.",
      control: { type: "select" },
      options: [
        "bottom-start",
        "bottom-end",
        "top-start",
        "top-end",
        "right-start",
        "left-start",
        "top",
        "bottom",
        "left",
        "right",
      ],
    },
    offset: {
      description: "Offset in pixels between the swatch and the popover.",
      control: { type: "number" },
    },
    labelPosition: {
      description:
        "Sets whether the label is rendered above or beside the swatch.",
      options: ["top", "side"],
      control: { type: "radio" },
      table: { defaultValue: { summary: "top" } },
    },
  },
  render: function Render(args) {
    return <ColorPicker {...args} />;
  },
} satisfies Meta<ColorPickerProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
