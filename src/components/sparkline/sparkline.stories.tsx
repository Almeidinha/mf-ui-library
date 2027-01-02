import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatCard } from "components/stat-card";

import { Sparkline, SparklineProps } from "./sparkline";

type SparklineStoryArgs = SparklineProps & {
  preset?: "line" | "area" | "statCard";
};

const meta = {
  title: "Components/Sparkline",
  component: Sparkline,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { Sparkline } from "@almeidinha/mf-ui/sparkline";

<Sparkline data={[3, 8, 5, 12, 9]} showArea ariaLabel="Revenue trend" />
\`\`\`

A dependency-free inline SVG line chart. Without \`ariaLabel\` it is treated as
decorative (\`aria-hidden\`), which is the right default next to a visible value.
Non-finite data points (NaN/Infinity) are dropped, and invalid dimensions fall
back to the defaults (120x32).

Use the story's \`preset\` control to switch between a plain line, an area
fill, and the sparkline inside a StatCard footer. The \`area\` and \`statCard\`
presets override \`showArea\`/dimensions.

        `,
      },
    },
  },
  args: {
    preset: "line",
    data: [4, 7, 5, 11, 9, 14, 12, 18],
    width: 120,
    height: 32,
    strokeWidth: 1.5,
    showArea: false,
    responsive: false,
    ariaLabel: "Revenue trend",
  },
  argTypes: {
    preset: {
      description:
        "Story-only preset: 'line' renders the sparkline from the props below; 'area' adds the gradient fill at 180x48; 'statCard' shows it responsive in a StatCard footer.",
      control: { type: "radio" },
      options: ["line", "area", "statCard"],
      table: {
        category: "Demo",
        defaultValue: { summary: "line" },
      },
    },
    data: {
      description:
        "Data points plotted left to right. Non-finite values (NaN/Infinity) are dropped.",
      control: "object",
      table: {
        category: "Data",
        defaultValue: { summary: "[4, 7, 5, 11, 9, 14, 12, 18] (demo)" },
      },
    },
    width: {
      description:
        "SVG width in pixels. Invalid values (NaN, negative, 0) fall back to 120.",
      control: { type: "number" },
      table: {
        category: "Layout",
        defaultValue: { summary: "120" },
      },
    },
    height: {
      description:
        "SVG height in pixels. Invalid values (NaN, negative, 0) fall back to 32.",
      control: { type: "number" },
      table: {
        category: "Layout",
        defaultValue: { summary: "32" },
      },
    },
    responsive: {
      description:
        "Stretches the width to 100% of the container (height stays fixed; the viewBox scales non-uniformly).",
      control: { type: "boolean" },
      table: {
        category: "Behavior",
        defaultValue: { summary: "false" },
      },
    },
    showArea: {
      description: "Fills the area under the line with a soft gradient.",
      control: { type: "boolean" },
      table: {
        category: "Behavior",
        defaultValue: { summary: "false" },
      },
    },
    color: {
      description: "Line (and area gradient) color.",
      control: "color",
      table: {
        category: "Appearance",
        defaultValue: { summary: "Actions.Primary.Default" },
      },
    },
    strokeWidth: {
      description: "Line stroke width in pixels.",
      control: { type: "number" },
      table: {
        category: "Appearance",
        defaultValue: { summary: "1.5" },
      },
    },
    ariaLabel: {
      description:
        "Accessible name. Without it the sparkline is decorative (aria-hidden).",
      control: { type: "text" },
      table: {
        category: "Content",
        defaultValue: { summary: "undefined (decorative)" },
      },
    },
  },
  render: function Render(args: SparklineStoryArgs) {
    const { preset, ...rest } = args;

    if (preset === "statCard") {
      return (
        <StatCard
          label="Revenue"
          value="$1.2M"
          delta="+12.4%"
          trend="up"
          description="vs. last quarter"
          footer={
            <Sparkline {...rest} showArea width={220} height={40} responsive />
          }
        />
      );
    }

    if (preset === "area") {
      return <Sparkline {...rest} showArea width={180} height={48} />;
    }

    return <Sparkline {...rest} />;
  },
} satisfies Meta<SparklineStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
