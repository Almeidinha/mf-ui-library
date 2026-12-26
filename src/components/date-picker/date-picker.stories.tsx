import type { Meta, StoryObj } from "@storybook/react-vite";
import { Box, Flex } from "components/layout";
import { Button } from "components/molecules";
import { BodyLarge } from "components/typography";
import { Gap } from "foundation/spacing";
import { addDays, formatDate, getDay } from "helpers/date-functions";
import { type ComponentProps } from "react";
import { useArgs } from "storybook/internal/preview-api";

import { DatePicker } from "./date-picker";
import { DatePickerUTC } from "./date-picker-utc";
import { isUnavailableParams } from "./helpers/date-picker-factory";

type DatePickerArgs = ComponentProps<typeof DatePicker>;

const meta = {
  title: "Components/DatePicker",
  component: DatePicker,
  parameters: {
    layout: "centered",
    a11y: {
      options: {
        rules: {
          // react-multi-date-picker renders an unnamed dialog wrapper and
          // aria-label on role-less day cells; this is vendor markup.
          "aria-dialog-name": { enabled: false },
          "aria-prohibited-attr": { enabled: false },
        },
      },
    },
  },
  args: {
    value: "201-06-15",
    defaultValue: undefined,
    label: "Select a date",
    onChange: (date) => console.log("Selected date:", date),
    onOpenChange: (isOpen) =>
      console.log("DatePicker is now", isOpen ? "open" : "closed"),
    isOpen: false,
    defaultOpen: undefined,
    closeOnOutsideClick: true,
    disablePortal: true,
    format: "DD/MM/YYYY",
    min: undefined,
    max: undefined,
  },
  argTypes: {
    value: {
      description: "Controlled selected date value.",
      table: {
        category: "Controlled state",
        defaultValue: { summary: "201-06-15" },
      },
    },
    defaultValue: {
      description: "Initial selected date for uncontrolled usage.",
      table: {
        category: "Uncontrolled state",
        defaultValue: { summary: "undefined" },
      },
    },
    label: {
      description: "Label displayed for the date picker input.",
      table: {
        category: "Content",
        defaultValue: { summary: "Select a date" },
      },
    },
    disablePortal: {
      description:
        "Render the calendar inline under the input (true, default) or in a portal anchored to the input (false).",
      control: "boolean",
      table: {
        category: "Layout",
        defaultValue: { summary: "true" },
      },
    },
    closeOnOutsideClick: {
      description:
        "Close the calendar when the user clicks outside the input and calendar.",
      control: "boolean",
      table: {
        category: "Behavior",
        defaultValue: { summary: "true" },
      },
    },
    onChange: {
      description: "Called when the selected date changes.",
      table: {
        category: "Events",
        defaultValue: { summary: "undefined" },
      },
    },
    onOpenChange: {
      description: "Called when the calendar opens or closes.",
      table: {
        category: "Events",
        defaultValue: { summary: "undefined" },
      },
    },
    isOpen: {
      description: "Controlled open state for the calendar popover.",
      table: {
        category: "Controlled state",
        defaultValue: { summary: "false" },
      },
    },
    defaultOpen: {
      description: "Initial open state when the component is uncontrolled.",
      control: "boolean",
      table: {
        category: "Uncontrolled state",
        defaultValue: { summary: "undefined" },
      },
    },
    format: {
      description:
        "Date display format string or formatter function used in the input.",
      table: {
        category: "Formatting",
        defaultValue: { summary: "DD/MM/YYYY" },
      },
    },
    min: {
      description: "Minimum selectable date.",
      control: "date",
      table: {
        category: "Validation",
        defaultValue: { summary: "undefined" },
      },
    },
    max: {
      description: "Maximum selectable date.",
      control: "date",
      table: {
        category: "Validation",
        defaultValue: { summary: "undefined" },
      },
    },
  },
  render: function Render(args) {
    const [{ value, isOpen }, updateArgs] = useArgs<DatePickerArgs>();
    return (
      <Box style={{ height: 300 }}>
        <DatePicker
          {...args}
          onChange={(date) => updateArgs({ value: date, isOpen: false })}
          onOpenChange={(open) => updateArgs({ isOpen: open })}
          value={value}
          isOpen={isOpen}
        />
      </Box>
    );
  },
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const UTCDatePicker: Story = {
  render: function Render(args) {
    const [, updateArgs] = useArgs<DatePickerArgs>();
    return (
      <Flex style={{ height: 300 }} gap={Gap.xxl}>
        <DatePickerUTC
          {...args}
          label="Start Date without offset"
          onChange={(date) => updateArgs({ value: date, isOpen: false })}
          onOpenChange={(open) => updateArgs({ isOpen: open })}
        />
        <DatePicker
          {...args}
          label="Start Date with offset"
          onChange={(date) => updateArgs({ value: date, isOpen: false })}
          onOpenChange={(open) => updateArgs({ isOpen: open })}
        />
      </Flex>
    );
  },
  args: {
    value: "Tue Aug 08 2026 00:00:00 GMT+0000",
  },
};

export const AvailableDates: Story = {
  render: function Render() {
    const now = new Date();

    const today = formatDate(now, "YYYY-MM-DD", {
      outputTokens: "moment",
    });

    const tomorrowDate = addDays(new Date(now), 1);
    const tomorrow = formatDate(tomorrowDate, "YYYY-MM-DD", {
      outputTokens: "moment",
    });

    const isUnavailable = ({ date }: isUnavailableParams<string>) => {
      const day = getDay(date);
      return day === 0 || day === 6;
    };
    const isTomorrow = ({ date, isSameDate }: isUnavailableParams<string>) =>
      isSameDate(date, tomorrow);

    return (
      <Flex column gap={Gap.l} style={{ height: 300 }}>
        <BodyLarge>
          No weekends, and we can do same day but not next day.
        </BodyLarge>
        <DatePicker
          min={today}
          isAvailable={(props) => !isUnavailable(props) && !isTomorrow(props)}
        />
      </Flex>
    );
  },
};

export const ControlledOpen: Story = {
  render: function Render(args) {
    const [{ isOpen }, updateArgs] = useArgs<DatePickerArgs>();
    return (
      <Flex column gap={Gap.l} style={{ height: 300 }}>
        <Button onClick={() => updateArgs({ isOpen: !isOpen })}>
          {isOpen ? "Close" : "Open"} Sesame!
        </Button>
        <DatePicker
          {...args}
          isOpen={isOpen}
          onChange={(date) => updateArgs({ value: date, isOpen: false })}
          onOpenChange={(open) => updateArgs({ isOpen: open })}
        />
      </Flex>
    );
  },
  args: {
    label: "Start Date",
  },
};
