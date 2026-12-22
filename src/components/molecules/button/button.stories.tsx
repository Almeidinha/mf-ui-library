import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "components/icon";
import { InputField, InputText } from "components/input-field";
import { Flex } from "components/layout";
import { Gap } from "foundation/spacing";
import { useState } from "react";

import { Button, ButtonProps } from "./button";

type ButtonStoryArgs = Omit<
  ButtonProps,
  | "type"
  | "basic"
  | "primary"
  | "destructive"
  | "destructivePrimary"
  | "outline"
  | "plain"
  | "subtle"
  | "plainSubtle"
  | "small"
  | "default"
  | "large"
>;

const meta: Meta<ButtonStoryArgs> = {
  title: "Components/Button",
  component: Button,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`javascript
import { Button } from '@almeidinha/mf-ui/button'

<Button variant="primary">Save</Button>
\`\`\`

## Properties

The Button accepts the same properties as a normal button and has some additional ones.

| Prop          | Type                          | Description                                                         |
| ----------    | ---------                     | ------------------------------------------------------------------- |
|  variant?     |  see below                    | Visual treatment. Defaults to \`basic\`                                  |
|  size?        |  small / medium / large       | Padding scale. Defaults to \`medium\`                                    |
|  IconPrefix?  |  Icon                         | It will add the given Icon before the text                           |
|  IconSuffix?  |  Icon                         | It will add the given Icon after the text                            |
|  loading?     |  boolean                      | Replaces the text with a loading icon                                |
|  type ?       |  string                       | Changes the type of the button. Leave it empty for the default type |

The available variants are: \`basic\`, \`primary\`, \`destructive\`,
\`destructive-primary\`, \`outline\`, \`plain\`, \`subtle\` and \`plain-subtle\`.

The legacy boolean flags (\`primary\`, \`small\`, ...) still work but are deprecated.

        `,
      },
    },
  },
  tags: ["autodocs"],
  args: {
    variant: "basic",
    size: "medium",
    children: "Button",
    loading: false,
    disabled: false,
    IconPrefix: undefined,
    IconSuffix: undefined,
  },
  argTypes: {
    variant: {
      description: "Selects the button visual treatment.",
      control: { type: "select" },
      options: [
        "basic",
        "primary",
        "destructive",
        "destructive-primary",
        "outline",
        "plain",
        "subtle",
        "plain-subtle",
      ],
      table: {
        defaultValue: { summary: "basic" },
      },
    },
    size: {
      description: "Adjusts the button size.",
      control: { type: "radio" },
      options: ["small", "medium", "large"],
      table: {
        defaultValue: { summary: "medium" },
      },
    },
    IconPrefix: {
      description: "Optional icon shown before the button label.",
      control: { type: "select" },
      options: ["Bell", "CircleInfo"],
      mapping: {
        Bell: () => <Icon.Bell />,
        CircleInfo: () => <Icon.CircleInfo />,
      },
    },
    IconSuffix: {
      description: "Optional icon shown after the button label.",
      control: { type: "select" },
      options: ["Bell", "CircleInfo"],
      mapping: {
        Bell: () => <Icon.Bell />,
        CircleInfo: () => <Icon.CircleInfo />,
      },
    },
    children: {
      description: "Text or content rendered inside the button.",
      table: {
        defaultValue: { summary: "Button" },
      },
    },
    loading: {
      description: "Shows a loading state inside the button.",
      table: {
        defaultValue: { summary: "false" },
      },
    },
    disabled: {
      description: "Disables the button and prevents interaction.",
      table: {
        defaultValue: { summary: "false" },
      },
    },
  },
} satisfies Meta<ButtonStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Docs: Story = {
  render: (args) => <Button {...args} />,
};

export const DisabledLoadingExample: Story = {
  render: function Render() {
    const [invalid, setInvalid] = useState(false);
    const [disabled, setDisabled] = useState(true);
    const [loading, setLoading] = useState(false);
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setLoading(true);
          setTimeout(() => setLoading(false), 2000);
        }}
      >
        <Flex column gap={Gap.xs}>
          <InputText.Label label="Country Code" htmlFor="country_code">
            <InputField
              type="text"
              placeholder="Enter a country code..."
              id="country_code"
              name="country_code"
              pattern="[A-Za-z]{3}"
              onInvalid={() => setInvalid(true)}
              invalid={invalid}
              onChange={() => {
                setInvalid(false);
                setDisabled(false);
              }}
              title="Three letter country code"
              required
            />
          </InputText.Label>
          <Button
            variant="primary"
            type="submit"
            disabled={disabled}
            loading={loading}
          >
            Send
          </Button>
        </Flex>
      </form>
    );
  },
  parameters: {
    docs: { disable: true },
  },
};
