import { render, screen } from "@testing-library/react";

import { Sparkline } from "./index";

describe("Sparkline Tests", () => {
  it("renders a line path for the data", () => {
    const { container } = render(<Sparkline data={[1, 4, 2, 6]} />);

    const paths = container.querySelectorAll("path");
    expect(paths).toHaveLength(1);
    expect(paths[0].getAttribute("d")).toMatch(/^M[\d.]+,[\d.]+ L/);
  });

  it("is decorative by default and labelled when given a name", () => {
    const { container, rerender } = render(<Sparkline data={[1, 2]} />);

    expect(container.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );

    rerender(<Sparkline data={[1, 2]} ariaLabel="Revenue trend" />);

    expect(
      screen.getByRole("img", { name: "Revenue trend" }),
    ).toBeInTheDocument();
  });

  it("renders an area when requested", () => {
    const { container } = render(<Sparkline data={[1, 4, 2, 6]} showArea />);

    expect(container.querySelectorAll("path")).toHaveLength(2);
    expect(container.querySelector("linearGradient")).toBeInTheDocument();
  });

  it("handles empty and constant data", () => {
    const { container, rerender } = render(<Sparkline data={[]} />);

    expect(container.querySelectorAll("path")).toHaveLength(0);

    rerender(<Sparkline data={[5, 5, 5]} />);

    const path = container.querySelector("path");
    expect(path?.getAttribute("d")).not.toContain("NaN");
  });

  it("drops non-finite data points instead of poisoning the path", () => {
    const { container } = render(
      <Sparkline data={[1, Number.NaN, Infinity, 3]} />,
    );

    const d = container.querySelector("path")?.getAttribute("d") ?? "";

    expect(d).not.toContain("NaN");
    expect(d).not.toContain("Infinity");
    // Only the two finite points remain: one moveto, one lineto.
    expect(d.match(/L/g)).toHaveLength(1);
  });

  it("falls back to default dimensions for invalid sizes", () => {
    const { container } = render(
      <Sparkline data={[1, 2]} width={Number.NaN} height={-5} />,
    );

    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("width", "120");
    expect(svg).toHaveAttribute("height", "32");
    expect(svg).toHaveAttribute("viewBox", "0 0 120 32");
    expect(container.querySelector("path")?.getAttribute("d")).not.toContain(
      "NaN",
    );
  });

  it("renders a dot for a single data point", () => {
    const { container } = render(<Sparkline data={[5]} />);

    expect(container.querySelector("circle")).toBeInTheDocument();
    expect(container.querySelectorAll("path")).toHaveLength(0);
  });

  it("forwards refs and svg attributes", () => {
    const ref = { current: null as SVGSVGElement | null };
    render(<Sparkline data={[1, 2]} ref={ref} data-testid="spark" />);

    expect(ref.current?.tagName).toBe("svg");
    expect(screen.getByTestId("spark")).toBe(ref.current);
  });

  it("applies size and color", () => {
    const { container } = render(
      <Sparkline data={[1, 2]} width={80} height={20} color="#ff0000" />,
    );

    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("width", "80");
    expect(svg).toHaveAttribute("height", "20");
    expect(container.querySelector("path")).toHaveAttribute(
      "stroke",
      "#ff0000",
    );
  });
});
