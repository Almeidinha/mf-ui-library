import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconMinor } from "components/icon";

import {
  SegmentedControl,
  SegmentedControlOption,
  SegmentedControlProps,
} from "./segmented-control";

type SegmentedControlStoryArgs = SegmentedControlProps<string> & {
  /** Story-only: decorate every option with an icon. */
  showIcons?: boolean;
  /** Story-only: disable a single option by value (or none). */
  disabledOption?: string;
};

const options = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
];

const meta: Meta<SegmentedControlStoryArgs> = {
  title: "Components/SegmentedControl",
  component: SegmentedControl,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
A compact single-choice control.

\`\`\`tsx
import { SegmentedControl } from "@almeidinha/mf-ui/segmented-control";

<SegmentedControl aria-label="Period" options={options} defaultValue="day" />
\`\`\`

Implements the radiogroup pattern with roving tabindex; arrow keys follow the
writing direction. Use the \`showIcons\` story control to preview options
decorated with icons. (Sizes and full width are covered by the \`size\` and
\`fullWidth\` controls.)
        `,
      },
    },
  },
  args: {
    "aria-label": "Period",
    options,
    size: "medium",
    fullWidth: false,
    disabled: false,
    defaultValue: "day",
    showIcons: false,
    disabledOption: "none",
  },
  argTypes: {
    options: { control: "object" },
    onChange: { control: false },
    value: { control: false },
    size: {
      control: "inline-radio",
      options: ["small", "medium", "large"],
    },
    showIcons: {
      description: "Story-only: decorate every option with an icon.",
      control: "boolean",
      table: {
        category: "Story controls",
        defaultValue: { summary: "false" },
      },
    },
    disabledOption: {
      description:
        'Story-only: disable the option with this value ("none" leaves every option enabled).',
      control: { type: "select" },
      options: ["none", "day", "week", "month", "year"],
      table: {
        category: "Story controls",
        defaultValue: { summary: "none" },
      },
    },
    disabled: {
      description: "Disables the whole control.",
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
  },
  render: function Render(args) {
    const { showIcons, disabledOption, options: baseOptions, ...rest } = args;
    const options: SegmentedControlOption<string>[] = baseOptions.map(
      (option) => ({
        ...option,
        ...(showIcons ? { icon: <IconMinor.Bars /> } : {}),
        ...(disabledOption &&
        disabledOption !== "none" &&
        option.value === disabledOption
          ? { disabled: true }
          : {}),
      }),
    );

    return <SegmentedControl {...rest} options={options} />;
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
