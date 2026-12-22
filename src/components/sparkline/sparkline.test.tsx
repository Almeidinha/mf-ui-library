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
