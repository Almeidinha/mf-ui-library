import { isNil } from "@helpers";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, vi } from "vitest";

import { DatePicker, DatePickerUTC } from "./index";

describe("DatePicker", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2024, 0, 15, 12));
  });
  afterEach(() => vi.useRealTimers());
  describe("Controls", () => {
    it("renders the controls you pass with the role button", () => {
      render(
        <DatePicker>
          <DatePicker.Controls>
            <div>Hello</div>
          </DatePicker.Controls>
        </DatePicker>,
      );

      const controls = screen.getByRole("combobox");

      expect(controls).toBeInTheDocument();
      expect(within(controls).getByText("Hello")).toBeInTheDocument();
    });

    it("clicking the controls you pass in opens the Calendar", async () => {
      render(
        <DatePicker>
          <DatePicker.Controls>
            <div>Hello</div>
          </DatePicker.Controls>
        </DatePicker>,
      );

      expect(
        screen.queryByRole("dialog", { name: /choose date/i }),
      ).not.toBeInTheDocument();
      await userEvent.click(screen.getByRole("combobox"));
      expect(
        screen.getByRole("dialog", { name: /choose date/i }),
      ).toBeInTheDocument();
    });

    it("clicking the calendar icon opens the Calendar", async () => {
      const user = userEvent.setup();
      render(<DatePicker label="Appointment date" />);

      expect(
        screen.queryByRole("dialog", { name: /appointment date/i }),
      ).not.toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Choose date" }));

      expect(
        screen.getByRole("dialog", { name: /appointment date/i }),
      ).toBeInTheDocument();
    });

    it("renders the calendar in a portal when disablePortal is false", () => {
      render(
        <DatePicker
          label="Appointment date"
          defaultOpen
          disablePortal={false}
        />,
      );

      const dialog = screen.getByRole("dialog", {
        name: /appointment date/i,
      });
      // AnchoredLayer portal wrapper is a direct child of <body>.
      expect(dialog.parentElement?.parentElement).toBe(document.body);
    });

    it("closes on outside click by default", () => {
      render(<DatePicker label="Appointment date" defaultOpen />);

      const dialog = screen.getByRole("dialog", {
        name: /appointment date/i,
      });
      fireEvent.mouseDown(dialog);
      expect(
        screen.getByRole("dialog", { name: /appointment date/i }),
      ).toBeInTheDocument();

      fireEvent.mouseDown(document.body);
      expect(
        screen.queryByRole("dialog", { name: /appointment date/i }),
      ).not.toBeInTheDocument();
    });

    it("stays open on outside click when closeOnOutsideClick is false", () => {
      render(
        <DatePicker
          label="Appointment date"
          defaultOpen
          closeOnOutsideClick={false}
        />,
      );

      fireEvent.mouseDown(document.body);

      expect(
        screen.getByRole("dialog", { name: /appointment date/i }),
      ).toBeInTheDocument();
    });

    it("calls the onClick you passed in to your controls", async () => {
      const handleClick = vi.fn();

      render(
        <DatePicker>
          <DatePicker.Controls>
            <button type="button" onClick={handleClick}>
              Hello
            </button>
          </DatePicker.Controls>
        </DatePicker>,
      );

      expect(
        screen.queryByRole("dialog", { name: /choose date/i }),
      ).not.toBeInTheDocument();
      await userEvent.click(screen.getByRole("combobox"));
      expect(handleClick).toHaveBeenCalled();
      // Clicking custom controls should still open the calendar.
      expect(
        screen.getByRole("dialog", { name: /choose date/i }),
      ).toBeInTheDocument();
    });

    it("renders an input by default with the role button", () => {
      render(<DatePicker label="Start Date" />);

      expect(screen.getByLabelText("Start Date")).toBeInTheDocument();
      expect(screen.getByRole("combobox")).toBeInTheDocument();
    });

    describe("the default controls", () => {
      it("shows a placeholder when there is no value", () => {
        render(<DatePicker label="Start Date" />);

        expect(screen.getByLabelText("Start Date")).toHaveAttribute(
          "placeholder",
          "DD/MM/YYYY",
        );
      });

      it("shows a value when there is a value", () => {
        render(
          <DatePicker
            value="2022-12-03"
            onChange={() => undefined}
            label="Start Date"
          />,
        );

        expect(screen.getByLabelText("Start Date")).toHaveAttribute(
          "value",
          "03/12/2022",
        );
      });

      it("formats the value with the given format string", () => {
        const date = "2022-12-03";
        const formatted = "3/12/2022";

        render(
          <DatePicker
            value={date}
            format="D/MM/YYYY"
            onChange={() => undefined}
            label="Start Date"
          />,
        );

        expect(screen.getByLabelText("Start Date")).toHaveAttribute(
          "value",
          formatted,
        );
      });

      it("formats the value with the given format function", () => {
        const date = "2022-12-03";
        const formatted = "3/12/2022";

        render(
          <DatePicker
            value={date}
            onChange={() => undefined}
            format={({ date, defaultFormatter }) =>
              isNil(date)
                ? "Next Available"
                : `Date: ${defaultFormatter(date, "D/MM/YYYY")}`
            }
            label="Start Date"
          />,
        );

        expect(screen.getByLabelText("Start Date")).toHaveAttribute(
          "value",
          `Date: ${formatted}`,
        );
      });

      it("formats an uncontrolled default value", () => {
        render(<DatePicker defaultValue="2024-01-15" label="Date" />);
        expect(screen.getByRole("combobox")).toHaveValue("15/01/2024");
      });

      it("opens the calendar on click", async () => {
        render(<DatePicker />);

        expect(
          screen.queryByRole("dialog", { name: /choose date/i }),
        ).not.toBeInTheDocument();
        expect(screen.queryByRole("combobox")).toBeInTheDocument();
        await userEvent.click(screen.getByRole("combobox"));
        expect(
          screen.queryByRole("dialog", { name: /choose date/i }),
        ).toBeInTheDocument();
      });

      it("renders the given label", () => {
        render(<DatePicker label="Appointment date" />);
        expect(screen.getByRole("combobox")).toHaveAccessibleName(
          "Appointment date",
        );
      });
      it("accepts a custom placeholder", () => {
        render(<DatePicker placeholder="Choose an appointment" />);
        expect(
          screen.getByPlaceholderText("Choose an appointment"),
        ).toBeInTheDocument();
      });
      it("marks required inputs", () => {
        render(<DatePicker required />);
        expect(screen.getByRole("combobox")).toBeRequired();
      });
      it("disables the input and prevents opening", async () => {
        render(<DatePicker disabled />);
        const input = screen.getByRole("combobox");
        expect(input).toBeDisabled();
        await userEvent.click(input);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });

      it("the input respects the required property", async () => {
        render(
          <form onSubmit={(e) => e.preventDefault()} data-testid="form">
            <DatePicker label="Start Date" required />
            <button type="submit">Click Me</button>
          </form>,
        );

        // it is initially empty
        expect(screen.getByLabelText("Start Date*")).toHaveAttribute(
          "value",
          "",
        );

        // try to submit
        await userEvent.click(screen.getByText("Click Me"));

        // we can't
        expect(document.querySelectorAll(":invalid").length).not.toBe(0);

        // click to open the dialog
        await userEvent.click(screen.getByLabelText("Start Date*"));

        // click the date... 12
        await userEvent.click(screen.getByText("12"));

        // now the inpupt has a value
        expect(screen.getByLabelText("Start Date*")).toHaveAttribute(
          "value",
          expect.stringContaining("12"),
        );

        // try to submit again
        await userEvent.click(screen.getByText("Click Me"));

        // we can!
        expect(document.querySelectorAll(":invalid").length).toBe(0);
      });
    });
  });

  it("renders a calendar when open", () => {
    render(<DatePicker defaultOpen label="Start Date" />);

    expect(
      screen.queryByRole("dialog", { name: "Start Date" }),
    ).toBeInTheDocument();
  });

  it("renders no calendar when closed", () => {
    render(<DatePicker label="Start Date" />);

    expect(
      screen.queryByRole("dialog", { name: "Start Date" }),
    ).not.toBeInTheDocument();
  });

  it("passes children to the Calendar", () => {
    render(
      <DatePicker defaultOpen>
        <div>WHOA</div>
      </DatePicker>,
    );

    const calendar = screen.getByRole("dialog", { name: /choose date/i });
    expect(within(calendar).getByText("WHOA")).toBeInTheDocument();
  });

  describe("Calendar", () => {
    it("prevents selecting dates outside min and max bounds", async () => {
      const onChange = vi.fn();
      render(
        <DatePicker
          defaultOpen
          min="2024-01-10"
          max="2024-01-20"
          onChange={onChange}
        />,
      );
      const dialog = within(
        screen.getByRole("dialog", { name: "Choose date" }),
      );
      await userEvent.click(dialog.getByText("9"));
      await userEvent.click(dialog.getByText("21"));
      expect(onChange).not.toHaveBeenCalled();
      await userEvent.click(dialog.getByText("10"));
      expect(onChange).toHaveBeenCalledWith("2024-01-10");
    });
    it("prevents selecting unavailable dates", async () => {
      const onChange = vi.fn();
      render(
        <DatePicker
          defaultOpen
          isAvailable={({ date }) => date !== "2024-01-16"}
          onChange={onChange}
        />,
      );
      const dialog = within(
        screen.getByRole("dialog", { name: "Choose date" }),
      );
      await userEvent.click(dialog.getByText("16"));
      expect(onChange).not.toHaveBeenCalled();
      await userEvent.click(dialog.getByText("17"));
      expect(onChange).toHaveBeenCalledWith("2024-01-17");
    });
    it("requests closing a controlled calendar while leaving visibility to its parent", async () => {
      const onOpenChange = vi.fn();
      const onChange = vi.fn();
      render(
        <DatePicker isOpen onOpenChange={onOpenChange} onChange={onChange} />,
      );
      await userEvent.click(
        within(screen.getByRole("dialog", { name: "Choose date" })).getByText(
          "18",
        ),
      );
      expect(onChange).toHaveBeenCalledWith("2024-01-18");
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(
        screen.getByRole("dialog", { name: "Choose date" }),
      ).toBeInTheDocument();
    });
    it("emits changes, updates the input, and closes after selecting a date", async () => {
      const onChange = vi.fn();
      render(<DatePicker defaultOpen onChange={onChange} label="Date" />);
      await userEvent.click(
        within(screen.getByRole("dialog", { name: "Date" })).getByText("18"),
      );
      expect(onChange).toHaveBeenCalledWith("2024-01-18");
      expect(screen.getByRole("combobox")).toHaveValue("18/01/2024");
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("formats keeps the same date regardless of timezone", () => {
    const date = "Tue Aug 08 2023 00:00:00 GMT+0000";

    render(
      <DatePickerUTC
        value={date}
        onChange={() => undefined}
        label="Start Date"
      />,
    );

    expect(screen.getByLabelText("Start Date")).toHaveAttribute(
      "value",
      "08/08/2023",
    );
  });
});
