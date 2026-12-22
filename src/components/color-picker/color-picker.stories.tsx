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

## How to use

\`\`\`tsx
import { ColorPicker } from "@almeidinha/mf-ui/color-picker";

<ColorPicker
  defaultValue="#2563EB"
  aria-label="Chart color"
  onChange={(color) => console.log(color)}
/>
\`\`\`

A swatch opens a popover with the native color input, a hex field and presets.
Values are normalized to uppercase hex; the hex field never commits an invalid
value. Controlled (\`value\`) and uncontrolled (\`defaultValue\`) values are supported.

        `,
      },
    },
  },
  args: {
    defaultValue: "#0792D4",
    disabled: false,
    label: "Brand color",
  },
  argTypes: {
    onChange: { control: false },
    presets: { control: "object" },
    value: { control: false },
  },
} satisfies Meta<ColorPickerProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const CustomPresets: Story = {
  args: {
    presets: ["#0F172A", "#334155", "#64748B", "#94A3B8", "#E2E8F0", "#F8FAFC"],
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};
