import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Surface } from "foundation/colors";
import { vi } from "vitest";

import { List } from "./index";

describe("List Tests", () => {
  it("renders a labelled list with primary and secondary text", () => {
    render(
      <List aria-label="Reports">
        <List.Item primary="Q4 revenue" secondary="Updated 2h ago" />
        <List.Item primary="Churn" />
      </List>,
    );

    expect(screen.getByRole("list", { name: "Reports" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Q4 revenue")).toBeInTheDocument();
    expect(screen.getByText("Updated 2h ago")).toBeInTheDocument();
  });

  it("renders leading and trailing slots", () => {
    render(
      <List>
        <List.Item
          primary="Region"
          leading={<span data-testid="leading" />}
          trailing={<span data-testid="trailing" />}
        />
      </List>,
    );

    expect(screen.getByTestId("leading")).toBeInTheDocument();
    expect(screen.getByTestId("trailing")).toBeInTheDocument();
  });

  it("renders clickable items", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <List>
        <List.Item primary="Open report" onClick={handleClick} />
      </List>,
    );

    await user.click(screen.getByRole("button", { name: "Open report" }));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("disables clickable items", () => {
    render(
      <List>
        <List.Item primary="Open report" onClick={vi.fn()} disabled />
      </List>,
    );

    expect(screen.getByRole("button", { name: "Open report" })).toBeDisabled();
  });

  it("styles the selected item", () => {
    render(
      <List>
        <List.Item primary="Active" selected />
      </List>,
    );

    expect(screen.getByRole("listitem")).toHaveStyle({
      background: Surface.Selected.Soft,
    });
  });

  it("draws dividers between items", () => {
    render(
      <List dividers>
        <List.Item primary="One" />
        <List.Item primary="Two" />
      </List>,
    );

    // jsdom applies the rule inconsistently, so assert the generated CSS.
    const cssText = Array.from(document.querySelectorAll("style"))
      .map((style) => style.textContent ?? "")
      .join("\n")
      .replace(/\s+/g, "");
    const listClass = screen.getByRole("list").className.split(" ").at(-1);

    expect(cssText).toContain(`${listClass}>li+li`);
    expect(cssText).toContain("border-top:1pxsolid");
  });
});
