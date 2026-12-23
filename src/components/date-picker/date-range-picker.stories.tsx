import type { Meta, StoryObj } from "@storybook/react-vite";
import { CardFrame } from "components/shared-styled-components";
import { useState } from "react";

import {
  type DateRange,
  DateRangePicker,
  type DateRangePreset,
  getRelativeDateRangePresets,
} from ".";

function DateRangePickerDemo({
  label,
  numberOfMonths,
  initialRange = {},
  presets,
}: {
  label?: string;
  numberOfMonths?: number;
  initialRange?: DateRange;
  presets?: DateRangePreset[];
}) {
  const [range, setRange] = useState<DateRange>(initialRange);

  return (
    <CardFrame column style={{ width: "100%", maxWidth: 360 }}>
      <DateRangePicker
        label={label}
        numberOfMonths={numberOfMonths}
        value={range}
        onChange={setRange}
        presets={presets}
      />
      <pre style={{ margin: 0 }}>{JSON.stringify(range, null, 2)}</pre>
    </CardFrame>
  );
}

const meta = {
  title: "Components/DateRangePicker",
  component: DateRangePickerDemo,
  parameters: { layout: "centered" },
  args: {
    label: "Period",
    numberOfMonths: 2,
    initialRange: {},
    presets: undefined,
  },
  argTypes: {
    presets: { control: "object" },
  },
} satisfies Meta<typeof DateRangePickerDemo>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithPresets: Story = {
  args: {
    presets: getRelativeDateRangePresets(),
  },
};
