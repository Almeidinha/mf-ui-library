import { render, screen } from "@testing-library/react";

import { ProgressBar } from "./index";

describe("ProgressBar", () => {
  it("renders with default (medium) size and progress aria", () => {
    render(<ProgressBar progress={10} aria-label="Progress" />);

    const track = screen.getByRole("progressbar", { name: "Progress" });
    const fill = track.firstElementChild as HTMLElement | null;

    expect(track).toBeInTheDocument();
    expect(track).toHaveStyle("height: 16px");
    expect(track).toHaveAttribute("aria-valuenow", "10");
    expect(track).toHaveAttribute("aria-valuetext", "10%");

    expect(fill).not.toBeNull();
    expect(fill as HTMLElement).toHaveStyle("width: 10%");
  });

  it("renders with large size", () => {
    render(<ProgressBar progress={4} size="large" aria-label="Progress" />);

    const track = screen.getByRole("progressbar", { name: "Progress" });
    expect(track).toBeInTheDocument();
    expect(track).toHaveStyle("height: 32px");
  });

  it("renders with small size", () => {
    render(<ProgressBar progress={4} size="small" aria-label="Progress" />);

    const track = screen.getByRole("progressbar", { name: "Progress" });
    expect(track).toBeInTheDocument();
    expect(track).toHaveStyle("height: 8px");
  });

  it("sets fill width based on clamped progress", () => {
    render(<ProgressBar progress={120} size="large" aria-label="Progress" />);

    const track = screen.getByRole("progressbar", { name: "Progress" });
    const fill = track.firstElementChild as HTMLElement | null;

    expect(track).toHaveAttribute("aria-valuenow", "100");
    expect(track).toHaveAttribute("aria-valuetext", "100%");

    expect(fill).not.toBeNull();
    expect(fill as HTMLElement).toHaveStyle("width: 100%");
  });

  it("clamps negative and non-finite progress values", () => {
    const { rerender } = render(
      <ProgressBar progress={-20} aria-label="Progress" />,
    );
    const track = screen.getByRole("progressbar", { name: "Progress" });

    expect(track).toHaveAttribute("aria-valuenow", "0");
    rerender(<ProgressBar progress={Number.NaN} aria-label="Progress" />);
    expect(track).toHaveAttribute("aria-valuenow", "0");

    rerender(
      <ProgressBar progress={Number.POSITIVE_INFINITY} aria-label="Progress" />,
    );
    expect(track).toHaveAttribute("aria-valuenow", "100");
    expect(track.firstElementChild as HTMLElement).toHaveStyle("width: 100%");
  });

  it("rounds fractional progress for aria values but keeps the exact fill width", () => {
    render(<ProgressBar progress={33.6} aria-label="Progress" />);

    const track = screen.getByRole("progressbar", { name: "Progress" });
    expect(track).toHaveAttribute("aria-valuenow", "34");
    expect(track).toHaveAttribute("aria-valuetext", "34%");
    expect(track.firstElementChild as HTMLElement).toHaveStyle("width: 33.6%");
  });
});
