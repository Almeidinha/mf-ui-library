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
  disablePortal,
  closeOnOutsideClick,
}: {
  label?: string;
  numberOfMonths?: number;
  initialRange?: DateRange;
  presets?: DateRangePreset[];
  disablePortal?: boolean;
  closeOnOutsideClick?: boolean;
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
        disablePortal={disablePortal}
        closeOnOutsideClick={closeOnOutsideClick}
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
    disablePortal: true,
    closeOnOutsideClick: true,
  },
  argTypes: {
    presets: { control: "object" },
    disablePortal: {
      description:
        "Render the calendar inline under the input (true, default) or in a portal anchored to the input (false).",
      control: "boolean",
    },
    closeOnOutsideClick: {
      description:
        "Close the calendar when the user clicks outside the input and calendar.",
      control: "boolean",
    },
  },
  render: function Render(args) {
    return <DateRangePicker {...args} />;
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
