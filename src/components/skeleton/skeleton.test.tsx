import { render, screen } from "@testing-library/react";

import { Skeleton } from "./index";

describe("Skeleton", () => {
  it("renders the default text skeleton", () => {
    const { container } = render(<Skeleton />);

    const skeleton = container.firstChild;

    expect(skeleton).toBeInTheDocument();
    expect(skeleton).toHaveStyle({ display: "block" });
    expect(skeleton).toHaveStyle({ width: "100%" });
    expect(skeleton).toHaveStyle({ height: "1em" });
    expect(skeleton).toHaveStyle({ borderRadius: "4px" });
    expect(skeleton).toHaveAttribute("aria-hidden", "true");
  });

  it("renders a circular skeleton with explicit dimensions", () => {
    const { container } = render(
      <Skeleton variant="circular" width={40} height={40} />,
    );

    const skeleton = container.firstChild;

    expect(skeleton).toBeInTheDocument();
    expect(skeleton).toHaveStyle({ width: "40px" });
    expect(skeleton).toHaveStyle({ height: "40px" });
    expect(skeleton).toHaveStyle({ borderRadius: "50%" });
  });

  it("renders a rounded skeleton with custom string dimensions", () => {
    const { container } = render(
      <Skeleton variant="rounded" width="12rem" height="3rem" />,
    );

    const skeleton = container.firstChild;

    expect(skeleton).toBeInTheDocument();
    expect(skeleton).toHaveStyle({ width: "12rem" });
    expect(skeleton).toHaveStyle({ height: "3rem" });
    expect(skeleton).toHaveStyle({ borderRadius: "8px" });
  });

  it("renders a 40px square for a bare circular skeleton", () => {
    const { container } = render(<Skeleton variant="circular" />);

    const skeleton = container.firstChild;

    expect(skeleton).toHaveStyle({ width: "40px" });
    expect(skeleton).toHaveStyle({ height: "40px" });
    expect(skeleton).toHaveStyle({ borderRadius: "50%" });
  });

  it("mirrors the given dimension for circular skeletons", () => {
    const { container } = render(<Skeleton variant="circular" width={48} />);

    expect(container.firstChild).toHaveStyle({
      width: "48px",
      height: "48px",
    });
  });

  it("falls back for invalid sizes instead of emitting invalid CSS", () => {
    const { container } = render(<Skeleton width={-10} />);

    expect(container.firstChild).toHaveStyle({ width: "100%" });
  });

  it("forwards refs and html attributes", () => {
    const ref = { current: null as HTMLSpanElement | null };
    render(<Skeleton ref={ref} data-testid="skel" id="loading-1" />);

    expect(ref.current?.tagName).toBe("SPAN");
    expect(screen.getByTestId("skel")).toBe(ref.current);
    expect(ref.current).toHaveAttribute("id", "loading-1");
  });

  it("disables animation styles when animation is false", () => {
    const { container } = render(<Skeleton animation={false} width={120} />);

    const skeleton = container.firstChild as HTMLElement;

    expect(skeleton).toBeInTheDocument();
    expect(skeleton.style.animation).toBe("");
  });
});
