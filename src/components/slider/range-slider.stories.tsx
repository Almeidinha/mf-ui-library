import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/internal/preview-api";

import { RangeSlider, RangeSliderProps } from "./range-slider";

type RangeSliderStoryArgs = RangeSliderProps & {
  /** Story-only: show the histogram graph built from the sample data. */
  showGraph?: boolean;
};

// Deterministic bell-shaped sample data (peak at 25, like typical prices)
// so the histogram has varied bar heights instead of a flat line. The
// graph aggregates occurrences per value, so pushing each value `count`
// times is all it takes; counts come from a Gaussian weight per value.
const prices: number[] = [];
for (let value = 1; value <= 50; value++) {
  const distance = value - 25;
  const count = Math.max(
    2,
    Math.round(120 * Math.exp(-(distance * distance) / (2 * 8 * 8))),
  );
  for (let i = 0; i < count; i++) {
    prices.push(value);
  }
}

const meta: Meta<RangeSliderStoryArgs> = {
  title: "Components/RangeSlider",
  component: RangeSlider,
  parameters: {
    docs: {
      description: {
        component: `
 The Graph is built on top of the \`recharts\` library, which provides a solid
 foundation for building charts with complex interactions. When \`data\` is
 provided, the component builds a bar graph on top of the slider and uses
 the data's minimum and maximum values as the slider range; toggle the
 \`showGraph\` story control to preview with and without it.
---

## How to use

\`\`\`tsx
import { RangeSlider } from './index'

<RangeSlider
  max={max}
  values={[min, max]}
/>
\`\`\`

---
        `,
      },
    },
  },
  args: {
    min: 0,
    max: 100,
    values: [10, 35],
    prefix: "",
    graphHeight: 100,
    editable: false,
    data: undefined,
    maxLabel: "Max",
    minLabel: "Min",
    onChange: undefined,
    onKeyUp: undefined,
    showGraph: true,
  },
  argTypes: {
    min: {
      description: "Minimum allowed slider value.",
      table: {
        defaultValue: { summary: "0" },
      },
    },
    max: {
      description: "Maximum allowed slider value.",
      table: {
        defaultValue: { summary: "100" },
      },
    },
    values: {
      description: "Controlled lower and upper values for the selected range.",
      table: {
        defaultValue: { summary: "[10, 35]" },
      },
    },
    prefix: {
      description: "Optional prefix shown with the selected values.",
      table: {
        defaultValue: { summary: '""' },
      },
    },
    editable: {
      description: "Allows typing the selected min and max values directly.",
      table: {
        defaultValue: { summary: "false" },
      },
    },
    graphHeight: {
      description: "Height of the optional graph rendered above the slider.",
      table: {
        defaultValue: { summary: "100" },
      },
    },
    minLabel: {
      description: "Label shown next to the minimum value field.",
      table: {
        defaultValue: { summary: "Min" },
      },
    },
    maxLabel: {
      description: "Label shown next to the maximum value field.",
      table: {
        defaultValue: { summary: "Max" },
      },
    },
    data: {
      description:
        "readonly number[] - An array of numbers representing the data points for the graph. " +
        "The graph will use the minimum and maximum values of this array as the range for the slider. " +
        "In this story the data is driven by the showGraph control.",
      control: false,
      table: {
        type: { summary: "readonly number[]" },
        defaultValue: { summary: "undefined" },
      },
    },
    showGraph: {
      description:
        "Story-only: render the histogram graph from the sample data and adopt its domain (1–50) as the slider range.",
      control: "boolean",
      table: {
        category: "Story controls",
        defaultValue: { summary: "true" },
      },
    },
    onChange: {
      description:
        "(value: number) => void) - Callback function that is called when the slider value changes.",
      table: {
        defaultValue: { summary: "undefined" },
      },
    },
    onKeyUp: {
      description:
        "(value: number) => void) - Callback function that is called when a key is released while the slider handle is focused.",
      table: {
        defaultValue: { summary: "undefined" },
      },
    },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<RangeSliderStoryArgs>();
    const { showGraph, ...rest } = args;

    return (
      <RangeSlider
        {...rest}
        data={showGraph ? prices : undefined}
        onChange={(values) => updateArgs({ values })}
      />
    );
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
