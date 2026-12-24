import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import React from "react";
import { vi } from "vitest";

import { DataGrid } from "./data-grid";
import type { DataGridColumn } from "./types";

type TestRow = {
  id: number;
  name: string;
  country: string;
  state: string;
  city: string;
};

type SpanRow = {
  id: number;
  region: string;
  team: string;
  metric: string;
  note: string;
};

const rows: TestRow[] = [
  {
    id: 2,
    name: "Bruno",
    country: "Brazil",
    state: "Rio de Janeiro",
    city: "Rio de Janeiro",
  },
  {
    id: 1,
    name: "Alice",
    country: "Brazil",
    state: "Sao Paulo",
    city: "Sao Paulo",
  },
  {
    id: 3,
    name: "Carla",
    country: "United States",
    state: "California",
    city: "San Francisco",
  },
];

const columns: DataGridColumn<TestRow>[] = [
  {
    field: "name",
    headerName: "Name",
    sortable: true,
  },
  {
    field: "country",
    headerName: "Country",
    sortable: true,
  },
  {
    field: "actions",
    type: "actions",
    headerName: "Actions",
    getActions: (row) => [
      {
        key: `view-${row.id}`,
        label: `View ${row.name}`,
        onClick: vi.fn(),
      },
    ],
  },
];

const groupedColumns: DataGridColumn<TestRow>[] = [
  {
    field: "name",
    headerName: "Name",
    sortable: true,
  },
  {
    field: "country",
    headerName: "Country",
    sortable: true,
  },
  {
    field: "state",
    headerName: "State",
    sortable: true,
  },
  {
    field: "city",
    headerName: "City",
    sortable: true,
  },
];

const spanColumns: DataGridColumn<SpanRow>[] = [
  {
    field: "team",
    headerName: "Team",
    rowSpan: ({ row, rowIndex, rows }) => {
      const nextRow = rows[rowIndex + 1];

      return nextRow && nextRow.team === row.team ? 2 : undefined;
    },
  },
  {
    field: "metric",
    headerName: "Metric",
    colSpan: ({ row }) => (row.metric.startsWith("Summary") ? 2 : undefined),
  },
  {
    field: "note",
    headerName: "Note",
  },
];

const spanRows: SpanRow[] = [
  {
    id: 1,
    region: "North",
    team: "Core",
    metric: "Revenue",
    note: "$120k",
  },
  {
    id: 2,
    region: "North",
    team: "Core",
    metric: "Summary: Core",
    note: "2 active deals",
  },
  {
    id: 3,
    region: "South",
    team: "Platform",
    metric: "Revenue",
    note: "$90k",
  },
  {
    id: 4,
    region: "South",
    team: "Platform",
    metric: "Summary: Platform",
    note: "1 renewal",
  },
];

async function chooseSelectOption(
  user: ReturnType<typeof userEvent.setup>,
  controlName: string,
  optionText: string,
) {
  const trigger = screen.getByRole("combobox", { name: controlName });

  await user.click(trigger);

  // Wait for any previously opened menu to finish its exit animation.
  await waitFor(() => {
    expect(document.querySelectorAll(".select-menu")).toHaveLength(1);
  });

  const menu = document.querySelector(".select-menu") as HTMLElement;
  const option = within(menu)
    .getByText(optionText)
    .closest('[data-role="option"]');

  expect(option).not.toBeNull();

  fireEvent.click(option as HTMLElement);
}

function getCellByText(text: string) {
  const element = screen.getByText(text);
  const cell = element.closest('[role="gridcell"], [role="columnheader"]');

  expect(cell).not.toBeNull();

  return cell as HTMLDivElement;
}

function getGridHeader() {
  const [header] = screen.getAllByRole("rowgroup");

  return header as HTMLDivElement;
}

describe("DataGrid accessibility", () => {
  it("keeps explicit column widths fixed in responsive mode when another column can grow", () => {
    render(
      <DataGrid
        rows={rows}
        columns={[
          {
            field: "name",
            headerName: "Name",
            width: 120,
          },
          {
            field: "country",
            headerName: "Country",
          },
          {
            field: "city",
            headerName: "City",
            width: 140,
          },
        ]}
        rowKey="id"
        paginated={false}
        searchable={false}
      />,
    );

    const styles = getComputedStyle(getGridHeader());

    expect(styles.gridTemplateColumns).toContain("120px");
    expect(styles.gridTemplateColumns).toContain("140px");
    expect(styles.gridTemplateColumns).toContain("minmax(160px, 1fr)");
    expect(styles.gridTemplateColumns).not.toContain("minmax(120px, 1fr)");
    expect(styles.gridTemplateColumns).not.toContain("minmax(140px, 1fr)");
  });

  it("allows a fullWidth column to absorb remaining space even with an explicit width", () => {
    render(
      <DataGrid
        rows={rows}
        columns={[
          {
            field: "name",
            headerName: "Name",
            width: 120,
          },
          {
            field: "country",
            headerName: "Country",
            width: 220,
            fullWidth: true,
          },
          {
            field: "city",
            headerName: "City",
            width: 140,
          },
        ]}
        rowKey="id"
        paginated={false}
        searchable={false}
      />,
    );

    const styles = getComputedStyle(getGridHeader());

    expect(styles.gridTemplateColumns).toContain("120px");
    expect(styles.gridTemplateColumns).toContain("140px");
    expect(styles.gridTemplateColumns).toContain("minmax(220px, 1fr)");
  });

  it("shows ellipsis styling for overflowing responsive cell content", () => {
    render(
      <DataGrid
        rows={[
          {
            id: 1,
            name: "Alpha",
            country:
              "This is a very long cell value that should truncate with an ellipsis in the responsive grid",
            state: "Sao Paulo",
            city: "Sao Paulo",
          },
        ]}
        columns={[
          {
            field: "name",
            headerName: "Name",
            width: 120,
          },
          {
            field: "country",
            headerName: "Country",
            width: 160,
          },
        ]}
        rowKey="id"
        paginated={false}
        searchable={false}
      />,
    );

    const cell = getCellByText(
      "This is a very long cell value that should truncate with an ellipsis in the responsive grid",
    );
    const content = cell.firstElementChild as HTMLElement | null;

    expect(content).not.toBeNull();

    const styles = getComputedStyle(content as HTMLElement);

    expect(styles.overflow).toBe("hidden");
    expect(styles.textOverflow).toBe("ellipsis");
    expect(styles.whiteSpace).toBe("nowrap");
  });

  it("supports wrapped cell overflow when configured at column level", () => {
    render(
      <DataGrid
        rows={[
          {
            id: 1,
            name: "Alpha",
            country:
              "This is a very long cell value that should wrap instead of truncating when configured at the column level.",
            state: "Sao Paulo",
            city: "Sao Paulo",
          },
        ]}
        columns={[
          {
            field: "name",
            headerName: "Name",
            width: 120,
          },
          {
            field: "country",
            headerName: "Country",
            width: 160,
            overflow: "wrap",
          },
        ]}
        rowKey="id"
        paginated={false}
        searchable={false}
      />,
    );

    const cell = getCellByText(
      "This is a very long cell value that should wrap instead of truncating when configured at the column level.",
    );
    const content = cell.firstElementChild as HTMLElement | null;

    expect(content).not.toBeNull();

    const styles = getComputedStyle(content as HTMLElement);

    expect(styles.overflow).toBe("visible");
    expect(styles.textOverflow).toBe("clip");
    expect(styles.whiteSpace).toBe("normal");
  });

  it("supports advanced filters with add, connector, and remove actions", async () => {
    const user = userEvent.setup();

    render(
      <DataGrid
        rows={rows}
        columns={groupedColumns}
        rowKey="id"
        paginated={false}
        searchable
        searchDebounce={0}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Advanced filters" }));

    await chooseSelectOption(user, "Filter 1 column", "Name");
    await chooseSelectOption(user, "Filter 1 operator", "Contains");
    await user.type(screen.getByLabelText("Filter 1 value"), "ali");

    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.queryByText("Bruno")).not.toBeInTheDocument();
    expect(screen.queryByText("Carla")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add filter" }));
    await chooseSelectOption(user, "Filter 2 connector", "Or");
    await chooseSelectOption(user, "Filter 2 column", "Country");
    await chooseSelectOption(user, "Filter 2 operator", "Contains");
    await user.type(screen.getByLabelText("Filter 2 value"), "united");

    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("Carla")).toBeInTheDocument();
    expect(screen.queryByText("Bruno")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove filter 1" }));

    expect(screen.queryByText("Alice")).not.toBeInTheDocument();
    expect(screen.getByText("Carla")).toBeInTheDocument();
  }, 30000);

  it("does not have accessibility violations in an interactive grouped state", async () => {
    const { container } = render(
      <DataGrid
        rows={rows}
        columns={columns}
        rowKey="id"
        paginated={false}
        searchable={false}
        checkboxSelection
        rowGrouping={{
          fields: ["country", "state"],
          collapsible: true,
        }}
      />,
    );

    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it("reflects controlled selection with aria-selected and aria-multiselectable", () => {
    render(
      <DataGrid
        rows={rows}
        columns={columns}
        rowKey="id"
        paginated={false}
        searchable={false}
        checkboxSelection
        selectedRows={[1, 3]}
      />,
    );

    const grid = screen.getByRole("grid", { name: "Data grid" });
    const aliceNameCell = getCellByText("Alice");
    const aliceCountryCell = screen
      .getAllByText("Brazil")[1]
      ?.closest('[role="gridcell"]');
    const carlaNameCell = getCellByText("Carla");
    const brunoNameCell = getCellByText("Bruno");

    expect(aliceCountryCell).not.toBeNull();
    expect(grid).toHaveAttribute("aria-multiselectable", "true");
    expect(aliceNameCell).toHaveAttribute("aria-selected", "true");
    expect(aliceCountryCell).toHaveAttribute("aria-selected", "true");
    expect(carlaNameCell).toHaveAttribute("aria-selected", "true");
    expect(brunoNameCell).not.toHaveAttribute("aria-selected");
  });

  it("omits aria-multiselectable when checkbox selection is disabled", () => {
    render(
      <DataGrid
        rows={rows}
        columns={columns}
        rowKey="id"
        paginated={false}
        searchable={false}
      />,
    );

    const grid = screen.getByRole("grid", { name: "Data grid" });

    expect(grid).not.toHaveAttribute("aria-multiselectable");
  });

  it("keeps inner controls tabbable when cell selection is disabled", async () => {
    const user = userEvent.setup();

    render(
      <DataGrid
        rows={rows}
        columns={columns}
        rowKey="id"
        paginated={false}
        searchable={false}
        checkboxSelection
      />,
    );

    await user.tab();
    expect(
      screen.getByRole("checkbox", { name: "Select all visible rows" }),
    ).toHaveFocus();

    await user.tab();
    expect(screen.getByRole("button", { name: "Name" })).toHaveFocus();
  });

  it("does not have accessibility violations with grouped headers and pinned columns", async () => {
    let container: HTMLElement | undefined;

    act(() => {
      ({ container } = render(
        <DataGrid
          rows={rows}
          columns={groupedColumns}
          rowKey="id"
          paginated={false}
          searchable={false}
          showCellBorders
          columnGroups={[
            {
              key: "identity",
              headerName: "Identity",
              fields: ["name"],
            },
            {
              key: "geography",
              headerName: "Geography",
              fields: ["country", "state", "city"],
            },
          ]}
          pinnedColumns={{ left: ["name"], right: ["city"] }}
        />,
      ));
    });

    await waitFor(() => {
      expect(
        screen.getByRole("columnheader", { name: "Identity" }),
      ).toBeInTheDocument();
    });

    const results = await axe(container!);

    expect(results).toHaveNoViolations();
  });

  it("exposes grid semantics and span metadata", () => {
    render(
      <DataGrid
        rows={spanRows}
        columns={spanColumns}
        rowKey="id"
        paginated={false}
        searchable={false}
      />,
    );

    const grid = screen.getByRole("grid", { name: "Data grid" });
    const summaryCell = getCellByText("Summary: Core");
    const teamCell = getCellByText("Core");

    expect(grid).toHaveAttribute("aria-colcount", "3");
    expect(grid).toHaveAttribute("aria-rowcount", "5");
    expect(summaryCell).toHaveAttribute("aria-colspan", "2");
    expect(teamCell).toHaveAttribute("aria-rowspan", "2");
  });

  it("supports header controls and keyboard body-cell selection", async () => {
    const user = userEvent.setup();

    function ControlledGrid() {
      const [selectedRows, setSelectedRows] = React.useState<React.Key[]>([]);

      return (
        <>
          <div data-testid="selected-count">{selectedRows.length}</div>
          <DataGrid
            rows={rows}
            columns={columns}
            rowKey="id"
            paginated={false}
            searchable={false}
            checkboxSelection
            cellSelection
            selectedRows={selectedRows}
            onSelectedRowsChange={(keys) => setSelectedRows(keys)}
          />
        </>
      );
    }

    render(<ControlledGrid />);

    await user.tab();

    const selectAllCheckbox = screen.getByRole("checkbox", {
      name: "Select all visible rows",
    });

    expect(selectAllCheckbox).toHaveFocus();

    await user.click(selectAllCheckbox);
    expect(screen.getByTestId("selected-count")).toHaveTextContent("3");

    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab();

    await waitFor(() => {
      expect(screen.getAllByRole("gridcell")[0]).toHaveFocus();
    });

    await user.keyboard("{Space}");
    expect(screen.getByTestId("selected-count")).toHaveTextContent("2");
  });

  it("supports keyboard sorting from column headers", async () => {
    const user = userEvent.setup();

    render(
      <DataGrid
        rows={rows}
        columns={columns}
        rowKey="id"
        paginated={false}
        searchable={false}
        cellSelection
      />,
    );

    await user.tab();

    const nameHeaderButton = screen.getByRole("button", { name: "Name" });

    expect(nameHeaderButton).toHaveFocus();

    await user.keyboard("{Enter}");

    const bodyCells = screen.getAllByRole("gridcell");

    expect(bodyCells[0]).toHaveTextContent("Alice");
    expect(screen.getByRole("columnheader", { name: /Name/ })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
  });

  it("sorts when clicking anywhere on a sortable header cell", async () => {
    const user = userEvent.setup();

    render(
      <DataGrid
        rows={rows}
        columns={columns}
        rowKey="id"
        paginated={false}
        searchable={false}
      />,
    );

    await user.click(screen.getByRole("columnheader", { name: "Name" }));

    expect(screen.getAllByRole("gridcell")[0]).toHaveTextContent("Alice");
    expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
  });

  it("sorts grouped leaf headers when clicking the full header cell", async () => {
    const user = userEvent.setup();

    render(
      <DataGrid
        rows={rows}
        columns={groupedColumns}
        rowKey="id"
        paginated={false}
        searchable={false}
        columnGroups={[
          {
            key: "identity",
            headerName: "Identity",
            fields: ["name"],
          },
          {
            key: "geography",
            headerName: "Geography",
            fields: ["country", "state", "city"],
          },
        ]}
      />,
    );

    await user.click(screen.getByRole("columnheader", { name: "Country" }));

    expect(screen.getAllByRole("gridcell")[1]).toHaveTextContent("Brazil");
    expect(
      screen.getByRole("columnheader", { name: "Country" }),
    ).toHaveAttribute("aria-sort", "ascending");
  });

  it("shows the actions column when showActionColumns is toggled on after mount", () => {
    const { rerender } = render(
      <DataGrid
        rows={rows}
        columns={columns}
        rowKey="id"
        showActionColumns={false}
        defaultColumnVisibility={{}}
      />,
    );

    expect(
      screen.queryByRole("columnheader", { name: "Actions" }),
    ).not.toBeInTheDocument();

    rerender(
      <DataGrid
        rows={rows}
        columns={columns}
        rowKey="id"
        showActionColumns
        defaultColumnVisibility={{}}
      />,
    );

    expect(
      screen.getByRole("columnheader", { name: "Actions" }),
    ).toBeInTheDocument();
  });

  it("supports keyboard opening row actions", async () => {
    const user = userEvent.setup();

    render(
      <DataGrid
        rows={rows}
        columns={columns}
        rowKey="id"
        paginated={false}
        searchable={false}
        cellSelection
      />,
    );

    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab();

    await waitFor(() => {
      expect(screen.getAllByRole("gridcell")[0]).toHaveFocus();
    });

    await user.keyboard("{ArrowRight}");
    await waitFor(() => {
      expect(screen.getAllByRole("gridcell")[1]).toHaveFocus();
    });

    await user.keyboard("{ArrowRight}");
    await waitFor(() => {
      expect(screen.getAllByRole("gridcell")[2]).toHaveFocus();
    });

    await user.keyboard("{Enter}");

    expect(
      await screen.findByRole("menuitem", { name: "View Bruno" }),
    ).toBeInTheDocument();
  });

  it("supports keyboard navigation across body cells with grouped headers and pinned columns", async () => {
    const user = userEvent.setup();

    render(
      <DataGrid
        rows={rows}
        columns={groupedColumns}
        rowKey="id"
        paginated={false}
        searchable={false}
        cellSelection
        columnGroups={[
          {
            key: "identity",
            headerName: "Identity",
            fields: ["name"],
          },
          {
            key: "geography",
            headerName: "Geography",
            fields: ["country", "state", "city"],
          },
        ]}
        pinnedColumns={{ left: ["name"], right: ["city"] }}
      />,
    );

    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab();

    const brunoNameCell = document.getElementById("data-grid-cell-2-name");
    const brunoCountryCell = document.getElementById(
      "data-grid-cell-2-country",
    );
    const brunoStateCell = document.getElementById("data-grid-cell-2-state");
    const brunoCityCell = document.getElementById("data-grid-cell-2-city");

    expect(brunoNameCell).not.toBeNull();
    expect(brunoCountryCell).not.toBeNull();
    expect(brunoStateCell).not.toBeNull();
    expect(brunoCityCell).not.toBeNull();
    expect(brunoNameCell).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    await waitFor(() => {
      expect(brunoCountryCell).toHaveFocus();
    });

    await user.keyboard("{ArrowRight}");
    await waitFor(() => {
      expect(brunoStateCell).toHaveFocus();
    });

    await user.keyboard("{ArrowRight}");
    await waitFor(() => {
      expect(brunoCityCell).toHaveFocus();
    });
  });

  it("supports keyboard expanding and collapsing grouped rows", async () => {
    const user = userEvent.setup();

    render(
      <DataGrid
        rows={rows}
        columns={columns.slice(0, 2)}
        rowKey="id"
        paginated={false}
        searchable={false}
        cellSelection
        rowGrouping={{
          fields: ["country", "state"],
          collapsible: true,
          defaultCollapsed: true,
        }}
      />,
    );

    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab();

    const brazilGroup = getCellByText("Brazil");

    await waitFor(() => {
      expect(brazilGroup).toHaveFocus();
    });
    expect(brazilGroup).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Alice")).not.toBeInTheDocument();

    await user.keyboard("{ArrowRight}");

    expect(brazilGroup).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Rio de Janeiro")).toBeInTheDocument();

    await user.keyboard("{ArrowDown}");
    await waitFor(() => {
      expect(getCellByText("Rio de Janeiro")).toHaveFocus();
    });

    await user.keyboard("{ArrowDown}");

    const saoPauloGroup = getCellByText("Sao Paulo");

    await waitFor(() => {
      expect(saoPauloGroup).toHaveFocus();
    });

    await user.keyboard("{ArrowRight}");

    expect(saoPauloGroup).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Alice")).toBeInTheDocument();

    await user.keyboard("{ArrowLeft}");

    expect(saoPauloGroup).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Alice")).not.toBeInTheDocument();

    await user.keyboard("{ArrowUp}");
    await waitFor(() => {
      expect(getCellByText("Rio de Janeiro")).toHaveFocus();
    });

    await user.keyboard("{ArrowUp}");
    await waitFor(() => {
      expect(brazilGroup).toHaveFocus();
    });

    await user.keyboard("{ArrowLeft}");

    expect(brazilGroup).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Sao Paulo")).not.toBeInTheDocument();
  });
});

describe("DataGrid resize and export", () => {
  it("renders resize handles only when resizableColumns is enabled", () => {
    const { rerender } = render(
      <DataGrid rows={rows} columns={columns} rowKey="id" />,
    );

    expect(screen.queryAllByRole("separator")).toHaveLength(0);

    rerender(
      <DataGrid rows={rows} columns={columns} rowKey="id" resizableColumns />,
    );

    expect(screen.getAllByRole("separator").length).toBeGreaterThan(0);
  });

  it("resizes a column by dragging its handle", () => {
    const onColumnResize = vi.fn<(field: string, width: number) => void>();

    render(
      <DataGrid
        rows={rows}
        columns={columns}
        rowKey="id"
        resizableColumns
        onColumnResize={onColumnResize}
      />,
    );

    const handle = screen.getByRole("separator", {
      name: "Resize Name column",
    });

    fireEvent.pointerDown(handle, { clientX: 100 });
    fireEvent.pointerMove(window, { clientX: 180 });
    fireEvent.pointerUp(window);

    expect(onColumnResize).toHaveBeenCalledWith("name", expect.any(Number));

    const [, width] = onColumnResize.mock.calls[0];
    expect(width).toBeGreaterThanOrEqual(64);
  });

  it("exports visible rows as CSV", async () => {
    const user = userEvent.setup();
    const onExport = vi.fn<(csv: string, rows: TestRow[]) => void>();

    render(
      <DataGrid
        rows={rows}
        columns={columns}
        rowKey="id"
        exportable
        onExport={onExport}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Export/ }));

    expect(onExport).toHaveBeenCalledTimes(1);

    const [csv, exportedRows] = onExport.mock.calls[0];

    expect(csv.split("\n")[0]).toBe("Name,Country");
    expect(csv).toContain("Alice,Brazil");
    expect(exportedRows).toHaveLength(3);
  });

  it("does not render the export action by default", () => {
    render(<DataGrid rows={rows} columns={columns} rowKey="id" />);

    expect(
      screen.queryByRole("button", { name: /Export/ }),
    ).not.toBeInTheDocument();
  });
});

describe("DataGrid column filters", () => {
  const filterColumns: DataGridColumn<TestRow>[] = [
    { field: "name", headerName: "Name", filterable: true },
    { field: "country", headerName: "Country" },
  ];

  it("filters and clears rows from a column header", async () => {
    const user = userEvent.setup();

    render(
      <DataGrid
        rows={rows}
        columns={filterColumns}
        rowKey="id"
        paginated={false}
        searchable={false}
      />,
    );

    expect(screen.getByText("Bruno")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Filter Name" }));
    await user.type(
      await screen.findByRole("textbox", { name: "Filter value for Name" }),
      "ali",
    );
    await user.click(screen.getByRole("button", { name: "Apply" }));

    await waitFor(() => {
      expect(screen.queryByText("Bruno")).not.toBeInTheDocument();
    });
    expect(screen.getByText("Alice")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Filter Name" }));
    await user.click(screen.getByRole("button", { name: "Clear" }));

    await waitFor(() => {
      expect(screen.getByText("Bruno")).toBeInTheDocument();
    });
  });
});

describe("DataGrid aggregates", () => {
  it("renders footer aggregates over the filtered rows", () => {
    const aggregateColumns: DataGridColumn<TestRow>[] = [
      { field: "name", headerName: "Name" },
      { field: "id", headerName: "ID", aggregate: "sum" },
      { field: "city", headerName: "City", aggregate: "count" },
    ];

    const { container } = render(
      <DataGrid
        rows={rows}
        columns={aggregateColumns}
        rowKey="id"
        paginated={false}
        searchable={false}
      />,
    );

    const footer = container.querySelector(
      '[data-slot="data-grid-footer"]',
    ) as HTMLElement;

    expect(footer).toBeInTheDocument();
    expect(within(footer).getByText("6")).toBeInTheDocument();
    expect(within(footer).getByText("3")).toBeInTheDocument();
  });
});

describe("DataGrid grouped header filters", () => {
  it("renders the filter control in grouped header cells", () => {
    render(
      <DataGrid
        rows={rows}
        columns={[
          { field: "name", headerName: "Name", filterable: true },
          { field: "country", headerName: "Country" },
        ]}
        columnGroups={[
          {
            key: "identity",
            headerName: "Identity",
            fields: ["name", "country"],
          },
        ]}
        rowKey="id"
        paginated={false}
        searchable={false}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Filter Name" }),
    ).toBeInTheDocument();
  });
});
