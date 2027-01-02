import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import {
  Table,
  TableBody,
  TableBodyCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "./table";

function renderSelectHeader(checked?: boolean) {
  return render(
    <Table>
      <TableHead>
        <TableRow>
          <TableHeaderCell.Select
            checked={checked}
            onChange={() => undefined}
          />
        </TableRow>
      </TableHead>
    </Table>,
  );
}

function renderActionsTable(onDelete: () => void) {
  return render(
    <Table>
      <TableBody>
        <TableRow>
          <TableBodyCell>Row one</TableBodyCell>
          <TableBodyCell.Actions>
            <TableBodyCell.Action onClick={onDelete}>
              Delete
            </TableBodyCell.Action>
          </TableBodyCell.Actions>
        </TableRow>
      </TableBody>
    </Table>,
  );
}

describe("Table Tests", () => {
  it("shows a check on the header select when checked is true", () => {
    renderSelectHeader(true);

    const checkbox = screen.getByRole("checkbox", {
      name: "Select all rows",
    }) as unknown as HTMLInputElement;

    expect(checkbox).toBeChecked();
    expect(checkbox.indeterminate).toBe(false);
  });

  it("shows an empty box on the header select when checked is false", () => {
    renderSelectHeader(false);

    const checkbox = screen.getByRole("checkbox", {
      name: "Select all rows",
    }) as unknown as HTMLInputElement;

    expect(checkbox).not.toBeChecked();
    expect(checkbox.indeterminate).toBe(false);
  });

  it("shows indeterminate on the header select when checked is undefined", () => {
    renderSelectHeader(undefined);

    const checkbox = screen.getByRole("checkbox", {
      name: "Select all rows",
    }) as unknown as HTMLInputElement;

    expect(checkbox.indeterminate).toBe(true);
  });

  it("exposes aria-sort and calls onSortClick from the header button", async () => {
    const onSortClick = vi.fn();
    const user = userEvent.setup();

    render(
      <Table>
        <TableHead>
          <TableRow>
            <TableHeaderCell sort="ASC" onSortClick={onSortClick}>
              Name
            </TableHeaderCell>
          </TableRow>
        </TableHead>
      </Table>,
    );

    const headerCell = screen.getByRole("columnheader", { name: /Name/ });
    expect(headerCell).toHaveAttribute("aria-sort", "ascending");

    await user.click(screen.getByRole("button", { name: /Name/ }));
    expect(onSortClick).toHaveBeenCalledTimes(1);
  });

  it("closes the row actions menu on Escape and refocuses the trigger", async () => {
    const user = userEvent.setup();
    renderActionsTable(() => undefined);

    const trigger = screen.getByRole("button", { name: "Row actions" });
    await user.click(trigger);
    expect(await screen.findByRole("menu")).toBeInTheDocument();

    const firstItem = await screen.findByRole("menuitem", { name: /Delete/ });
    await waitFor(() => {
      expect(firstItem).toHaveFocus();
    });

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(trigger);
  });

  it("runs the action and closes the menu when an item is clicked", async () => {
    const onDelete = vi.fn();
    const user = userEvent.setup();
    renderActionsTable(onDelete);

    await user.click(screen.getByRole("button", { name: "Row actions" }));
    await user.click(await screen.findByRole("menuitem", { name: /Delete/ }));

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("checks the body select checkbox when the row is selected", () => {
    render(
      <Table>
        <TableBody>
          <TableRow selected>
            <TableBodyCell.Select selected onChange={() => undefined} />
          </TableRow>
        </TableBody>
      </Table>,
    );

    expect(screen.getByRole("checkbox", { name: "Select row" })).toBeChecked();
  });
});
