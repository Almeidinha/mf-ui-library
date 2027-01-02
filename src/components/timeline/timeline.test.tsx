import { render, screen } from "@testing-library/react";
import { vi } from "vitest";

import { Timeline } from "./index";

const items = [
  {
    title: "Report created",
    description: "Quarterly revenue",
    timestamp: "2 hours ago",
    status: "success" as const,
  },
  {
    title: "Filters changed",
    timestamp: "1 hour ago",
    status: "active" as const,
  },
  { title: "Export requested", timestamp: "5 min ago" },
];

describe("Timeline Tests", () => {
  it("renders a labelled list with one item per entry", () => {
    render(<Timeline items={items} aria-label="Activity" />);

    expect(screen.getByRole("list", { name: "Activity" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("Report created")).toBeInTheDocument();
    expect(screen.getByText("Filters changed")).toBeInTheDocument();
  });

  it("renders descriptions and timestamps", () => {
    render(<Timeline items={items} />);

    expect(screen.getByText("Quarterly revenue")).toBeInTheDocument();
    expect(screen.getByText("2 hours ago")).toBeInTheDocument();
  });

  it("renders custom icons instead of the default dot", () => {
    render(
      <Timeline
        items={[{ title: "Deployed", icon: <span data-testid="icon">✓</span> }]}
      />,
    );

    expect(screen.getByTestId("icon")).toBeInTheDocument();
  });

  it("exposes non-default status as visually-hidden text", () => {
    render(
      <Timeline
        items={[
          { title: "Done thing", status: "success" },
          { title: "Plain thing" },
        ]}
      />,
    );

    expect(screen.getByText("(success)")).toBeInTheDocument();
    expect(screen.queryByText("(default)")).not.toBeInTheDocument();
  });

  it("does not warn about duplicate keys for repeated titles", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Timeline
        items={[{ title: "Same" }, { title: "Same" }, { title: "Same" }]}
      />,
    );

    const keyWarnings = errorSpy.mock.calls.filter((call) =>
      String(call[0]).includes("same key"),
    );
    expect(keyWarnings).toHaveLength(0);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    errorSpy.mockRestore();
  });

  it("renders an empty list for undefined items", () => {
    render(<Timeline items={undefined as never} />);

    expect(screen.getByRole("list", { name: "Timeline" })).toBeInTheDocument();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("forwards refs and html attributes to the list", () => {
    const ref = { current: null as HTMLOListElement | null };
    render(<Timeline ref={ref} items={items} data-testid="tl" />);

    expect(ref.current?.tagName).toBe("OL");
    expect(screen.getByTestId("tl")).toBe(ref.current);
  });

  it("draws a connector between items but not after the last one", () => {
    const { container } = render(<Timeline items={items} />);

    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(
      items.length * 1 + (items.length - 1),
    );
  });
});
