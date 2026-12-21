import type { Meta, StoryObj } from "@storybook/react-vite";
import { CardFrame } from "components/shared-styled-components";
import { useState } from "react";

import { type DateRange,DateRangePicker } from ".";

function DateRangePickerDemo({
  label,
  numberOfMonths,
  initialRange = {},
}: {
  label?: string;
  numberOfMonths?: number;
  initialRange?: DateRange;
}) {
  const [range, setRange] = useState<DateRange>(initialRange);

  return (
    <CardFrame column style={{ width: 360 }}>
      <DateRangePicker
        label={label}
        numberOfMonths={numberOfMonths}
        value={range}
        onChange={setRange}
      />
      <pre style={{ margin: 0 }}>
        {JSON.stringify(range, null, 2)}
      </pre>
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
  },
} satisfies Meta<typeof DateRangePickerDemo>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SingleMonth: Story = {
  args: { numberOfMonths: 1 },
};

export const WithValue: Story = {
  args: {
    initialRange: { start: "2024-01-01", end: "2024-01-31" },
  },
};
