import type { Meta, StoryObj } from "@storybook/react-vite";
import { Box } from "components/layout";
import type { ComponentProps } from "react";
import { useArgs } from "storybook/internal/preview-api";

import { InputNumber } from "./input-number";

type InputNumberStoryArgs = ComponentProps<typeof InputNumber> & {
  /** Story-only: render the Stepper controls slot. */
  showStepper?: boolean;
};

const meta: Meta<InputNumberStoryArgs> = {
  title: "Components/InputNumber",
  component: InputNumber,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { InputNumber } from "@almeidinha/mf-ui/input-field";

<InputNumber
  label="Quantity"
  value={quantity}
  onChange={setQuantity}
/>
\`\`\`

A number input over \`InputField\`: \`onChange\` reports \`number | undefined\`
(empty clears the value). Use the \`showStepper\` story control to toggle the
up/down stepper buttons rendered through the Controls slot.

        `,
      },
    },
  },
  args: {
    value: 42,
    label: "Quantity",
    placeholder: "Enter amount",
    disabled: false,
    invalid: false,
    errorText: "",
    required: false,
    prefix: "",
    suffix: "",
    labelPosition: "top",
    min: undefined,
    max: undefined,
    step: 1,
    showStepper: true,
  },
  argTypes: {
    value: { control: "number" },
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
    min: { control: "number" },
    max: { control: "number" },
    step: { control: "number" },
    onChange: { control: false },
    showStepper: {
      description:
        "Story-only: render the Stepper up/down buttons in the Controls slot.",
      control: "boolean",
      table: {
        category: "Story controls",
        defaultValue: { summary: "true" },
      },
    },
  },
  render: function Render(args) {
    const [{ value }, updateArgs] = useArgs<InputNumberStoryArgs>();
    const { showStepper, onChange, step, ...rest } = args;
    const stepSize = typeof step === "number" ? step : 1;

    const handleChange = (next?: number) => {
      onChange?.(next);
      updateArgs({ value: next });
    };

    return (
      <Box style={{ width: "100%", maxWidth: 320 }}>
        <InputNumber
          {...rest}
          step={step}
          value={value}
          onChange={handleChange}
        >
          {showStepper ? (
            <InputNumber.Controls>
              <InputNumber.Stepper
                onUpClick={() => handleChange((value ?? 0) + stepSize)}
                onDownClick={() => handleChange((value ?? 0) - stepSize)}
              />
            </InputNumber.Controls>
          ) : null}
        </InputNumber>
      </Box>
    );
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
