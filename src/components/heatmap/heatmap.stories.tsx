import type { Meta, StoryObj } from "@storybook/react-vite";
import { GRAY, GREEN, VIOLET } from "foundation/colors/base-palette";

import { Heatmap, HeatmapDatum, HeatmapProps } from "./heatmap";

type HeatmapStoryArgs = HeatmapProps & {
  preset?: "green" | "violetCompact" | "grayscale";
};

function toIsoDate(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

const yearData: HeatmapDatum[] = Array.from({ length: 365 }, (_, index) => {
  const date = new Date(2024, 0, 1 + index);

  return {
    date: toIsoDate(date),
    value: Math.round((Math.sin(index / 9) + Math.cos(index / 23) + 2) * 6),
  };
});

const meta: Meta<HeatmapStoryArgs> = {
  title: "Components/Heatmap",
  component: Heatmap,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { Heatmap } from "@almeidinha/mf-ui/heatmap";

<Heatmap
  data={[{ date: "2024-01-01", value: 4 }]}
  startDate="2024-01-01"
  endDate="2024-12-31"
/>
\`\`\`

A dependency-free calendar heatmap (weeks as columns, weekdays as rows).
Values map onto the \`colors\` scale; each cell has a native tooltip. Without
\`ariaLabel\` the chart is summarized for screen readers. The grid stays LTR,
like a calendar. Use the story's \`preset\` control to switch between the
green default, a compact violet, and a single-month grayscale rendering.

        `,
      },
    },
  },
  args: {
    startDate: "2024-01-01",
    endDate: "2024-12-31",
    cellSize: 12,
    cellGap: 3,
    showLegend: true,
    showMonthLabels: true,
    showWeekdayLabels: true,
    colors: [GREEN[100], GREEN[300], GREEN[500], GREEN[700], GREEN[900]],
    ariaLabel: "Contribution heatmap",
    preset: "green",
    data: yearData,
  },
  argTypes: {
    colors: { control: "object" },
    tooltipFormatter: { control: false },
    ariaLabel: { control: "text" },
    preset: {
      description:
        "Story-only preset bundle. Overrides colors (and cellSize/cellGap/showLegend for violetCompact, dates for grayscale) when not green.",
      control: { type: "radio" },
      options: ["green", "violetCompact", "grayscale"],
      table: {
        category: "Story controls",
        defaultValue: { summary: "green" },
      },
    },
    data: { control: "object" },
  },
  render: function Render(args) {
    const { preset, ...rest } = args;

    const presetArgs =
      preset === "violetCompact"
        ? {
            colors: [VIOLET[100], VIOLET[300], VIOLET[500], VIOLET[700]],
            cellSize: 9,
            cellGap: 2,
            showLegend: false,
          }
        : preset === "grayscale"
          ? {
              colors: [GRAY[100], GRAY[300], GRAY[500], GRAY[700], GRAY[900]],
              startDate: "2024-06-01",
              endDate: "2024-06-30",
            }
          : {};

    return <Heatmap {...rest} {...presetArgs} />;
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
