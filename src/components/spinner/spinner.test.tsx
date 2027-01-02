import { render, screen } from "@testing-library/react";

import { Spinner } from "./index";

describe("Spinner Tests", () => {
  it("should render the Spinner with default size", () => {
    render(<Spinner />);

    const spinner = screen.getByRole("status", { name: "Loading" });
    const svg = spinner.querySelector("svg");
    expect(svg).not.toBeNull();

    expect(spinner).toBeInTheDocument();
    expect(svg).toHaveStyle("height: 40px");
  });

  it("should render the Spinner with small size", () => {
    render(<Spinner small />);

    const spinner = screen.getByRole("status", { name: "Loading" });
    const svg = spinner.querySelector("svg");
    expect(svg).not.toBeNull();

    expect(spinner).toBeInTheDocument();
    expect(svg).toHaveStyle("height: 18px");
  });

  it("should render the Spinner with the size prop, taking precedence over flags", () => {
    render(<Spinner small size="large" />);

    const spinner = screen.getByRole("status", { name: "Loading" });
    expect(spinner.querySelector("svg")).toHaveStyle("height: 60px");
  });

  it("should announce a custom label", () => {
    render(<Spinner label="Please wait" />);

    expect(
      screen.getByRole("status", { name: "Please wait" }),
    ).toBeInTheDocument();
  });

  it("should be decorative when label is empty", () => {
    const { container } = render(<Spinner label="" />);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });

  it("should be decorative when aria-hidden is passed", () => {
    const { container } = render(<Spinner aria-hidden />);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });

  it("should forward refs and html attributes", () => {
    const ref = { current: null as HTMLDivElement | null };
    render(<Spinner ref={ref} data-testid="spin" id="loading-1" />);

    expect(ref.current?.tagName).toBe("DIV");
    expect(screen.getByTestId("spin")).toBe(ref.current);
    expect(ref.current).toHaveAttribute("id", "loading-1");
  });
});
