import "components/molecules";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { Flex } from "components/layout";
import { BodyLarge, Caption } from "components/typography";
import { Gap } from "foundation/spacing";
import { useState } from "react";
import { useArgs } from "storybook/internal/preview-api";

import { MultiChoiceList, MultiChoiceListProps } from "./multi-choice-list";

const meta = {
  title: "Components/MultiChoiceList",
  component: MultiChoiceList,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
A checkbox list for choosing any number of options.

\`\`\`tsx
import { MultiChoiceList } from "@almeidinha/mf-ui";

<MultiChoiceList
  options={[{ id: "1", label: "Email", value: "email" }]}
  value={["email"]}
  onChange={(next) => console.log(next)}
/>
\`\`\`

Each option accepts the Checkbox props (\`value\`, \`label\`, \`id\`, \`disabled\`,
\`helpMessage\`). See the controls below for the full list.
        `,
      },
    },
  },
  args: {
    options: [
      {
        label: "Apple",
        value: "apple",
        helpMessage: "This is a helpful message for Apple",
      },
      {
        label: "Banana",
        value: "banana",
        helpMessage: "This is a helpful message for Banana",
      },
      {
        label: "Cherry",
        value: "cherry",
        helpMessage: "This is a helpful message for Cherry",
      },
    ],
    value: [],
    errorMessage: "",
    className: "",
    onChange: () => {},
    defaultValue: undefined,
    name: "",
    "aria-label": "",
    "aria-labelledby": "",
  },
  argTypes: {
    options: {
      description: "Options rendered by the multi-choice list.",
      control: false,
      table: {
        category: "Data",
        type: {
          summary: "MultiChoiceOption[]",
          detail:
            "Array of options to render, each with shape { value: string; label: string; helpMessage?: string; disabled?: boolean; id?: string }",
        },
        defaultValue: {
          summary: "3 demo options",
        },
      },
    },
    className: {
      description: "Additional class names applied to the component root.",
      table: {
        category: "Appearance",
        type: {
          summary: "string",
          detail: "Additional CSS class names to apply to the component",
        },
        defaultValue: {
          summary: '""',
        },
      },
    },
    onChange: {
      description:
        "Called with the next selected values array when selection changes.",
      table: {
        category: "Events",
        type: {
          summary: "(next: string[]) => void",
          detail:
            "Function that receives the next selected values array when a change occurs, use for controlled mode. For uncontrolled mode, this is optional.",
        },
        defaultValue: {
          summary: "undefined",
        },
      },
    },
    value: {
      description: "Controlled array of selected option values.",
      table: {
        category: "Controlled state",
        type: {
          summary: "string[]",
          detail:
            "Array<string> representing selected values, use for controlled mode",
        },
        defaultValue: {
          summary: "[]",
        },
      },
    },
    defaultValue: {
      description: "Initial selected values when used uncontrolled.",
      table: {
        category: "Uncontrolled state",
        type: {
          summary: "string[]",
          detail:
            "string representing the default selected values, use for uncontrolled mode",
        },
        defaultValue: {
          summary: "undefined",
        },
      },
    },
    name: {
      description: "Name applied to the underlying checkbox group.",
      table: {
        category: "Accessibility",
        type: {
          summary: "string",
        },
        defaultValue: {
          summary: '""',
        },
      },
    },
    "aria-label": {
      description:
        "Accessible label for the group when no visible label is provided.",
      table: {
        category: "Accessibility",
        type: {
          summary: "string",
        },
        defaultValue: {
          summary: '""',
        },
      },
    },
    "aria-labelledby": {
      description: "References an element that labels the group.",
      table: {
        category: "Accessibility",
        type: {
          summary: "string",
        },
        defaultValue: {
          summary: '""',
        },
      },
    },
    errorMessage: {
      description: "Validation or helper message shown below the group.",
      table: {
        category: "Feedback",
        defaultValue: {
          summary: '""',
        },
      },
    },
  },
} satisfies Meta<typeof MultiChoiceList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Docs: Story = {
  render: function Render(args) {
    const [{ value }, updateArgs] = useArgs<MultiChoiceListProps>();

    const { defaultValue, ...restArgs } = args;
    return (
      <MultiChoiceList
        {...restArgs}
        value={value}
        onChange={(value) => updateArgs({ value })}
      />
    );
  },
};

export const Controlled: Story = {
  render: function Render(args) {
    const [selected, setSelected] = useState<string[]>([]);
    const handleChange = (values: string[]) => {
      setSelected(values);
    };
    const { defaultValue, ...restArgs } = args;
    return (
      <Flex column gap={Gap.m}>
        <BodyLarge>
          For the controlled version, the selected values are managed by the
          parent component. In this example, we display the currently selected
          values below the list.
        </BodyLarge>
        <MultiChoiceList
          {...restArgs}
          value={selected}
          onChange={(values) => handleChange(values)}
        />
        <Caption>{`Currently selected values: ${selected.join(", ")}`}</Caption>
      </Flex>
    );
  },
};
