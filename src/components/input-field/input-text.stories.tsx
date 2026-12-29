import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconMinor } from "components/icon";
import { Box } from "components/layout";
import type { ComponentProps } from "react";
import { useArgs } from "storybook/internal/preview-api";

import { InputText } from "./input-text";

type InputTextStoryArgs = ComponentProps<typeof InputText> & {
  /** Story-only: render the Icon slot. */
  showIcon?: boolean;
};

const meta: Meta<InputTextStoryArgs> = {
  title: "Components/InputText",
  component: InputText,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { InputText } from "@almeidinha/mf-ui/input-field";

<InputText
  label="First name"
  value={firstName}
  onChange={setFirstName}
/>
\`\`\`

A text input over \`InputField\`: the \`type\` is fixed to \`text\` and
\`onChange\` reports the string value directly (no event, no parsing) —
"useState-friendly" counterpart to \`InputNumber\`, which reports
\`number | undefined\`. Use \`InputField\` itself when you need the native
event API, another input \`type\`, or a forwarded ref. Use the \`showIcon\`
story control to toggle the icon rendered through the Icon slot.

        `,
      },
    },
  },
  args: {
    value: "Ada",
    label: "First name",
    placeholder: "Enter your name",
    disabled: false,
    invalid: false,
    errorText: "",
    required: false,
    prefix: "",
    suffix: "",
    labelPosition: "top",
    maxLength: undefined,
    showIcon: true,
  },
  argTypes: {
    value: { control: "text" },
    label: { control: "text" },
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    errorText: { control: "text" },
    required: { control: "boolean" },
    prefix: { control: "text" },
    suffix: { control: "text" },
    labelPosition: {
      control: { type: "radio" },
      options: ["top", "side"],
    },
    maxLength: { control: "number" },
    onChange: { control: false },
    showIcon: {
      description:
        "Story-only: render an icon in the Icon slot beside the input.",
      control: "boolean",
      table: {
        category: "Story controls",
        defaultValue: { summary: "true" },
      },
    },
  },
  render: function Render(args) {
    const [{ value }, updateArgs] = useArgs<InputTextStoryArgs>();
    const { showIcon, onChange, ...rest } = args;

    const handleChange = (next: string) => {
      onChange?.(next);
      updateArgs({ value: next });
    };

    return (
      <Box style={{ width: "100%", maxWidth: 320 }}>
        <InputText {...rest} value={value} onChange={handleChange}>
          {showIcon ? (
            <InputText.Icon>
              <IconMinor.FolderOpen />
            </InputText.Icon>
          ) : null}
        </InputText>
      </Box>
    );
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
