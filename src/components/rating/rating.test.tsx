import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { Rating } from "./index";

describe("Rating Tests", () => {
  it("renders a labelled radiogroup of stars", () => {
    render(<Rating label="Quality" defaultValue={2} />);

    expect(
      screen.getByRole("radiogroup", { name: "Quality" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(5);
    expect(screen.getByRole("radio", { name: "2 of 5" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("selects a rating on click", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(<Rating onChange={handleChange} />);

    await user.click(screen.getByRole("radio", { name: "4 of 5" }));

    expect(handleChange).toHaveBeenCalledWith(4);
    expect(screen.getByRole("radio", { name: "4 of 5" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("supports the keyboard", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(<Rating defaultValue={2} onChange={handleChange} />);

    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(handleChange).toHaveBeenLastCalledWith(3);

    await user.keyboard("{End}");
    expect(handleChange).toHaveBeenLastCalledWith(5);

    await user.keyboard("{Home}");
    expect(handleChange).toHaveBeenLastCalledWith(1);
  });

  it("respects a controlled value", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(<Rating value={3} onChange={handleChange} />);

    await user.click(screen.getByRole("radio", { name: "5 of 5" }));

    expect(handleChange).toHaveBeenCalledWith(5);
    expect(screen.getByRole("radio", { name: "3 of 5" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("renders read-only ratings as an image", () => {
    render(<Rating readOnly value={4} />);

    expect(
      screen.getByRole("img", { name: "Rating: 4 out of 5 stars" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
  });

  it("disables the stars", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(<Rating disabled onChange={handleChange} />);

    const star = screen.getByRole("radio", { name: "2 of 5" });
    expect(star).toBeDisabled();

    await user.click(star);
    expect(handleChange).not.toHaveBeenCalled();
  });

  it("clamps out-of-range values into the scale", () => {
    render(<Rating value={10} />);

    expect(screen.getByRole("radio", { name: "5 of 5" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("moves focus with keyboard selection", async () => {
    const user = userEvent.setup();
    render(<Rating defaultValue={2} />);

    await user.tab();
    expect(screen.getByRole("radio", { name: "2 of 5" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "3 of 5" })).toHaveFocus();
  });

  it("supports a custom maximum", () => {
    render(<Rating max={10} defaultValue={7} />);

    expect(screen.getAllByRole("radio")).toHaveLength(10);
    expect(screen.getByRole("radio", { name: "7 of 10" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });
});
