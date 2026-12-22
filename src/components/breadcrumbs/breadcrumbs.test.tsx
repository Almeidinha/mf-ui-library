import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { Breadcrumbs } from "./index";

describe("Breadcrumbs Tests", () => {
  it("renders a breadcrumb navigation with all items", () => {
    render(
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Reports", href: "/reports" },
          { label: "Q4 revenue" },
        ]}
      />,
    );

    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(nav).getByText("Home")).toBeInTheDocument();
    expect(within(nav).getByText("Reports")).toBeInTheDocument();
    expect(within(nav).getByText("Q4 revenue")).toBeInTheDocument();
  });

  it("marks only the last item as the current page", () => {
    render(
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Reports", href: "/reports" },
          { label: "Q4 revenue" },
        ]}
      />,
    );

    const current = screen
      .getAllByText(/Home|Reports|Q4 revenue/)
      .filter((element) => element.closest("[aria-current]"));

    expect(current).toHaveLength(1);
    expect(current[0]).toHaveAttribute("aria-current", "page");
    expect(current[0]).toHaveTextContent("Q4 revenue");
  });

  it("supports links, click handlers and plain items", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <Breadcrumbs
        items={[
          { label: "Home", href: "/home" },
          { label: "Reports", onClick: handleClick },
          { label: "Current" },
        ]}
      />,
    );

    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
      "href",
      "/home",
    );

    await user.click(screen.getByRole("button", { name: "Reports" }));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("collapses middle items when maxItems is exceeded", () => {
    render(
      <Breadcrumbs
        maxItems={3}
        items={[
          { label: "Home", href: "/" },
          { label: "Reports", href: "/reports" },
          { label: "2025", href: "/reports/2025" },
          { label: "Q4", href: "/reports/2025/q4" },
          { label: "Revenue" },
        ]}
      />,
    );

    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.getByText("…")).toBeInTheDocument();
    expect(screen.getByText("Revenue")).toBeInTheDocument();
    expect(screen.queryByText("Reports")).not.toBeInTheDocument();
  });

  it("renders a custom separator", () => {
    render(
      <Breadcrumbs
        separator="/"
        items={[{ label: "Home", href: "/" }, { label: "Current" }]}
      />,
    );

    expect(screen.getByText("/")).toHaveAttribute("aria-hidden", "true");
  });
});
