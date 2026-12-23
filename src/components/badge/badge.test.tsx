import { render, screen } from "@testing-library/react";
import { Radii } from "foundation/radii";

import { Badge } from "./badge";

describe("Badge", () => {
  it("should render Neutral Badge successfully", () => {
    const { baseElement } = render(<Badge neutral>Neutral</Badge>);
    expect(baseElement).toBeTruthy();
  });

  it("should render Informational Badge successfully", () => {
    const { baseElement } = render(<Badge info>Informational</Badge>);
    expect(baseElement).toBeTruthy();
  });

  it("should render Warning Badge successfully", () => {
    const { baseElement } = render(<Badge warning>Warning</Badge>);
    expect(baseElement).toBeTruthy();
  });

  it("should render Success Badge successfully", () => {
    const { baseElement } = render(<Badge success>Success</Badge>);
    expect(baseElement).toBeTruthy();
  });

  it("should render Critical Badge successfully", () => {
    const { baseElement } = render(<Badge critical>Critical</Badge>);
    expect(baseElement).toBeTruthy();
  });

  it("renders a span instead of a label", () => {
    render(<Badge neutral>Neutral</Badge>);

    expect(screen.getByText("Neutral").tagName).toBe("SPAN");
  });

  it("does not forward style-only props to the DOM", () => {
    render(<Badge info>Info</Badge>);

    const badge = screen.getByText("Info");
    expect(badge).not.toHaveAttribute("color");
    expect(badge).not.toHaveAttribute("info");
  });

  it("supports the square shape", () => {
    render(
      <Badge neutral shape="square">
        3
      </Badge>,
    );

    expect(screen.getByText("3")).toHaveStyle({ borderRadius: Radii.sm });
  });

  it("forwards aria attributes", () => {
    render(
      <Badge critical aria-label="2 errors">
        2
      </Badge>,
    );

    expect(screen.getByLabelText("2 errors")).toBeInTheDocument();
  });
});
