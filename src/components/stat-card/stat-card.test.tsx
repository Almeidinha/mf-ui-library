import { render, screen } from "@testing-library/react";
import { TextColors } from "foundation/colors";

import { StatCard } from "./index";

describe("StatCard Tests", () => {
  it("renders label, value, delta and description", () => {
    render(
      <StatCard
        label="Revenue"
        value="$1.2M"
        delta="+12.4%"
        trend="up"
        description="vs. last quarter"
      />,
    );

    expect(screen.getByText("Revenue")).toBeInTheDocument();
    expect(screen.getByText("$1.2M")).toBeInTheDocument();
    expect(screen.getByText("+12.4%")).toBeInTheDocument();
    expect(screen.getByText("vs. last quarter")).toBeInTheDocument();
  });

  it("colors an up trend as positive by default", () => {
    render(<StatCard label="Revenue" value="1" delta="+1" trend="up" />);

    expect(screen.getByText("+1")).toHaveStyle({
      color: TextColors.Success,
    });
  });

  it("colors a trend as negative when it opposes positiveTrend", () => {
    render(
      <StatCard
        label="Churn"
        value="4%"
        delta="+0.3%"
        trend="up"
        positiveTrend="down"
      />,
    );

    expect(screen.getByText("+0.3%")).toHaveStyle({
      color: TextColors.Critical,
    });
  });

  it("renders a flat trend as neutral", () => {
    render(<StatCard label="Users" value="10" delta="0" trend="flat" />);

    expect(screen.getByText("0")).toHaveStyle({
      color: TextColors.Muted,
    });
  });

  it("shows skeletons and aria-busy while loading", () => {
    render(<StatCard label="Revenue" value="$1.2M" loading />);

    const root = screen.getByText("Revenue").closest("div[aria-busy]");
    expect(root).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText("$1.2M")).not.toBeInTheDocument();
  });

  it("exposes the trend direction to assistive tech", () => {
    render(<StatCard label="Revenue" value="1" delta="+12.4%" trend="up" />);

    expect(screen.getByText("Trending up:")).toBeInTheDocument();
  });

  it("hides the footer while loading but keeps the description", () => {
    render(
      <StatCard
        label="Revenue"
        value="$1.2M"
        description="vs. last quarter"
        loading
        footer={<div>Footer data</div>}
      />,
    );

    expect(screen.queryByText("Footer data")).not.toBeInTheDocument();
    expect(screen.getByText("vs. last quarter")).toBeInTheDocument();
  });

  it("forwards refs and html attributes", () => {
    const ref = { current: null as HTMLDivElement | null };
    render(<StatCard ref={ref} label="Revenue" value="1" data-testid="card" />);

    expect(ref.current?.tagName).toBe("DIV");
    expect(screen.getByTestId("card")).toBe(ref.current);
  });

  it("renders an icon and footer", () => {
    render(
      <StatCard
        label="Revenue"
        value="1"
        icon={<svg data-testid="icon" />}
        footer={<button type="button">Details</button>}
      />,
    );

    expect(screen.getByTestId("icon")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Details" })).toBeInTheDocument();
  });
});
