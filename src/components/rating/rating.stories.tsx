import type { Meta, StoryObj } from "@storybook/react-vite";
import { Flex } from "components/layout";
import { Label } from "components/typography";
import { Gap } from "foundation/spacing";
import { useArgs } from "storybook/internal/preview-api";

import { Rating, RatingProps } from "./rating";

const meta: Meta<RatingProps> = {
  title: "Components/Rating",
  component: Rating,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { Rating } from "@almeidinha/mf-ui/rating";

<Rating label="Quality" defaultValue={3} onChange={(value) => save(value)} />
\`\`\`

A star rating built as an ARIA radiogroup: arrow keys move the selection
(focus follows it, reversed in RTL), Home/End jump to the edges. Use
\`readOnly\` to display an average (filled stars up to the value), or \`max\`
for a different scale.

This story shows both usage modes side by side: uncontrolled interactive
and controlled (driven by the \`value\` control). The \`readOnly\` and
\`disabled\` controls apply to both ratings, so you can preview those
modes (and the sizes) without leaving the story.

        `,
      },
    },
  },
  args: {
    label: "Quality",
    value: 2,
    defaultValue: 3,
    max: 5,
    size: "medium",
    disabled: false,
    readOnly: false,
  },
  argTypes: {
    label: {
      description: "Accessible name for the rating group.",
      control: "text",
      table: { defaultValue: { summary: "Quality" } },
    },
    value: {
      description: "Controlled value (drives the Controlled rating below).",
      control: "number",
      table: { defaultValue: { summary: "2" } },
    },
    defaultValue: {
      description:
        "Initial value for the uncontrolled rating. Changing it after mount has no effect.",
      control: "number",
      table: { defaultValue: { summary: "3" } },
    },
    max: {
      description: "Number of stars.",
      control: "number",
      table: { defaultValue: { summary: "5" } },
    },
    size: {
      description: "Star size for the interactive ratings.",
      control: { type: "inline-radio" },
      options: ["small", "medium", "large"],
      table: { defaultValue: { summary: "medium" } },
    },
    readOnly: {
      description: "Displays a read-only rating (no interaction).",
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
    disabled: {
      description: "Disables the rating (no interaction).",
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
    onChange: {
      control: false,
      description: "Callback when the value changes (interactive ratings).",
    },
  },
  render: function Render(args) {
    const [{ value }, updateArgs] = useArgs<RatingProps>();
    const { defaultValue, value: _valueArg, ...rest } = args;

    return (
      <Flex column gap={Gap.xl}>
        <Flex column gap={Gap.xs}>
          <Label strong>Interactive (uncontrolled)</Label>
          <Rating {...rest} defaultValue={defaultValue} />
        </Flex>

        <Flex column gap={Gap.xs}>
          <Label strong>Controlled</Label>
          <Rating
            {...rest}
            value={value}
            onChange={(next) => updateArgs({ value: next })}
          />
        </Flex>
      </Flex>
    );
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
