import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { MobileStepper } from "./mobile-stepper";
import { Stepper } from "./stepper";

const steps = [{ label: "Account" }, { label: "Details" }, { label: "Review" }];

describe("Stepper Tests", () => {
  it("renders every step as a list item", () => {
    render(<Stepper steps={steps} activeStep={1} />);

    expect(screen.getByRole("list", { name: "Progress" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("Account")).toBeInTheDocument();
    expect(screen.getByText("Details")).toBeInTheDocument();
    expect(screen.getByText("Review")).toBeInTheDocument();
  });

  it("marks only the active step with aria-current", () => {
    const { container } = render(<Stepper steps={steps} activeStep={1} />);

    const current = container.querySelectorAll('[aria-current="step"]');

    expect(current).toHaveLength(1);
    expect(current[0]).toHaveTextContent("Details");
  });

  it("renders steps as non-interactive divs without onStepClick", () => {
    render(<Stepper steps={steps} activeStep={1} />);

    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("shows a check for steps before the active one without completed flags", () => {
    render(<Stepper steps={steps} activeStep={1} />);

    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("✓");
    expect(items[1]).not.toHaveTextContent("✓");
  });

  it("does not warn about duplicate keys for repeated labels", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Stepper
        steps={[{ label: "Step" }, { label: "Step" }, { label: "Step" }]}
        activeStep={0}
      />,
    );

    const keyWarnings = errorSpy.mock.calls.filter((call) =>
      String(call[0]).includes("same key"),
    );
    expect(keyWarnings).toHaveLength(0);
    errorSpy.mockRestore();
  });

  it("marks every step completed when activeStep equals the step count", () => {
    const { container } = render(
      <Stepper steps={steps} activeStep={steps.length} />,
    );

    const items = screen.getAllByRole("listitem");
    items.forEach((item) => {
      expect(item).toHaveTextContent("✓");
    });
    expect(container.querySelector('[aria-current="step"]')).toBeNull();
  });

  it("falls back to the first step for a non-finite activeStep", () => {
    const { container } = render(
      <Stepper steps={steps} activeStep={Number.NaN} />,
    );

    expect(container.querySelector('[aria-current="step"]')).toHaveTextContent(
      "Account",
    );
  });

  it("only lets you click reachable steps in linear mode", async () => {
    const user = userEvent.setup();
    const handleStepClick = vi.fn();

    render(
      <Stepper steps={steps} activeStep={1} onStepClick={handleStepClick} />,
    );

    const buttons = screen.getAllByRole("button");

    fireEvent.click(buttons[2]);
    expect(handleStepClick).not.toHaveBeenCalled();

    await user.click(buttons[0]);
    expect(handleStepClick).toHaveBeenCalledWith(0);
  });

  it("allows any step in non-linear mode", async () => {
    const user = userEvent.setup();
    const handleStepClick = vi.fn();

    render(
      <Stepper
        steps={steps}
        activeStep={0}
        nonLinear
        onStepClick={handleStepClick}
      />,
    );

    await user.click(screen.getAllByRole("button")[2]);

    expect(handleStepClick).toHaveBeenCalledWith(2);
  });

  it("disables steps marked as disabled", () => {
    render(
      <Stepper
        steps={[{ label: "One" }, { label: "Two", disabled: true }]}
        activeStep={0}
        onStepClick={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Two" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("renders active content in vertical orientation", () => {
    render(
      <Stepper
        steps={[
          { label: "One", content: "First content" },
          { label: "Two", content: "Second content" },
        ]}
        activeStep={1}
        orientation="vertical"
      />,
    );

    expect(screen.getByText("Second content")).toBeInTheDocument();
    expect(screen.queryByText("First content")).not.toBeInTheDocument();
  });
});

describe("MobileStepper Tests", () => {
  it("renders back and next controls with progress", () => {
    render(<MobileStepper steps={3} activeStep={1} variant="progress" />);

    expect(screen.getByRole("button", { name: "Back" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();
    expect(screen.getByRole("progressbar")).toHaveAccessibleName(
      "Mobile progress",
    );
  });

  it("disables back on the first step and next on the last", () => {
    const { rerender } = render(<MobileStepper steps={2} activeStep={0} />);

    expect(screen.getByRole("button", { name: "Back" })).toBeDisabled();

    rerender(<MobileStepper steps={2} activeStep={1} />);

    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });
});
