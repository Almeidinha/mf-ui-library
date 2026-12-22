import { render, screen } from "@testing-library/react";

import { EmptyState } from "./index";

describe("EmptyState Tests", () => {
  it("renders the title, description and action", () => {
    render(
      <EmptyState
        title="No reports yet"
        description="Create your first report to see it here."
        action={<button type="button">New report</button>}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "No reports yet" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Create your first report to see it here."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "New report" }),
    ).toBeInTheDocument();
  });

  it("renders children alongside the action", () => {
    render(
      <EmptyState title="Nothing here" action={<button>Retry</button>}>
        <button>Docs</button>
      </EmptyState>,
    );

    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Docs" })).toBeInTheDocument();
  });

  it("hides the decorative icon from assistive tech", () => {
    const { container } = render(
      <EmptyState title="No data" icon={<svg data-testid="icon" />} />,
    );

    expect(container.querySelector('[aria-hidden="true"]')).toContainElement(
      screen.getByTestId("icon"),
    );
  });

  it("becomes a polite live region when live is set", () => {
    render(<EmptyState title="No results" live />);

    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveTextContent("No results");
  });

  it("does not render an action row without an action or children", () => {
    const { container } = render(<EmptyState title="Nothing yet" />);

    expect(container.querySelector("button")).not.toBeInTheDocument();
  });
});
