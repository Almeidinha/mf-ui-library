import { faker } from "@faker-js/faker/locale/pt_BR";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconMinor } from "components/icon";
import { Flex } from "components/layout";
import { createDataTableDataSourceCache } from "components/table-core/dataTableDataSource";
import type {
  DataTableColumn,
  DataTableDataSource,
  DataTableGetRowsParams,
  DataTableGroupValue,
  DataTableProps,
} from "components/table-core/types";
import { Label } from "components/typography";
import { useMemo, useState } from "react";

import { DataTable } from "./data-table";

// Keep generated story data stable between runs.
faker.seed(42);

type PersonRow = {
  id: number;
  firstName: string | null;
  lastName: string;
  age: number | null;
  role?: "user" | "admin" | "owner";
  isActive?: boolean;
  city?: string;
  state?: string;
  country?: string;
  company?: string;
  birth?: string;
};

type SpanStoryRow = {
  id: number;
  region: string;
  team: string;
  metric: string;
  note: string;
};

const SERVER_DATA_LATENCY_MS = 450;

function delay(ms: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function normalizeServerValue(value: unknown) {
  if (typeof value === "string") {
    return value.toLowerCase();
  }

  if (
    typeof value === "number" ||
    typeof value === "boolean" ||
    value instanceof Date
  ) {
    return String(value).toLowerCase();
  }

  return "";
}

function getServerColumnValue<T extends Record<string, unknown>>(
  row: T,
  column: DataTableColumn<T>,
) {
  if (column.type === "actions") {
    return "";
  }

  const fieldValue = row[column.field as keyof T];

  if (column.valueGetter) {
    return column.valueGetter(fieldValue, row);
  }

  return fieldValue;
}

function matchesServerFilter(
  value: string,
  params: DataTableGetRowsParams["filters"][number],
) {
  const query = params.value.trim().toLowerCase();

  switch (params.operator) {
    case "contains":
      return value.includes(query);
    case "notContains":
      return !value.includes(query);
    case "equals":
      return value === query;
    case "notEquals":
      return value !== query;
    case "startsWith":
      return value.startsWith(query);
    case "endsWith":
      return value.endsWith(query);
    case "isEmpty":
      return value.length === 0;
    case "isNotEmpty":
      return value.length > 0;
    default:
      return true;
  }
}

function buildServerQueryLabel(params: DataTableGetRowsParams) {
  const searchLabel = params.search
    ? `search="${params.search}"`
    : "search=none";
  const sortLabel = params.sortField
    ? `sort=${params.sortField}:${params.sortDirection.toLowerCase()}`
    : "sort=none";
  const filterLabel = params.filters.length
    ? `filters=${params.filters.length}`
    : "filters=none";

  return `page=${params.page + 1}, size=${params.pageSize}, ${searchLabel}, ${sortLabel}, ${filterLabel}`;
}

function createPersonServerRows(
  params: DataTableGetRowsParams,
  rows: PersonRow[],
  columns: DataTableColumn<PersonRow>[],
) {
  const searchableColumns = columns.filter(
    (
      column,
    ): column is Exclude<DataTableColumn<PersonRow>, { type: "actions" }> =>
      column.type !== "actions" && column.searchable !== false,
  );

  const query = params.search.trim().toLowerCase();

  const filteredRows = rows.filter((row) => {
    if (query) {
      const matchesQuery = searchableColumns.some((column) =>
        normalizeServerValue(getServerColumnValue(row, column)).includes(query),
      );

      if (!matchesQuery) {
        return false;
      }
    }

    return params.filters.reduce<boolean>((matches, filter, index) => {
      const column = searchableColumns.find(
        ({ field }) => field === filter.field,
      );

      if (!column) {
        return matches;
      }

      const nextMatch = matchesServerFilter(
        normalizeServerValue(getServerColumnValue(row, column)),
        filter,
      );

      if (index === 0) {
        return nextMatch;
      }

      return filter.connector === "or"
        ? matches || nextMatch
        : matches && nextMatch;
    }, true);
  });

  const sortedRows = [...filteredRows];

  if (params.sortField && params.sortDirection !== "NONE") {
    const sortColumn = columns.find(
      (column) =>
        column.type !== "actions" && String(column.field) === params.sortField,
    );

    if (sortColumn && sortColumn.type !== "actions") {
      sortedRows.sort((rowA, rowB) => {
        const a = sortColumn.sortValueGetter
          ? sortColumn.sortValueGetter(rowA)
          : getServerColumnValue(rowA, sortColumn);
        const b = sortColumn.sortValueGetter
          ? sortColumn.sortValueGetter(rowB)
          : getServerColumnValue(rowB, sortColumn);

        return normalizeServerValue(a).localeCompare(
          normalizeServerValue(b),
          undefined,
          {
            numeric: true,
            sensitivity: "base",
          },
        );
      });

      if (params.sortDirection === "DESC") {
        sortedRows.reverse();
      }
    }
  }

  if (!params.paginated) {
    return {
      rows: sortedRows,
      totalRows: sortedRows.length,
    };
  }

  const start = params.page * params.pageSize;

  return {
    rows: sortedRows.slice(start, start + params.pageSize),
    totalRows: sortedRows.length,
  };
}

type ServerDataTablePreviewProps = {
  args: Partial<DataTableProps<PersonRow>>;
  useCustomCache?: boolean;
  helperText: string;
};

function ServerDataTablePreview({
  args,
  useCustomCache = false,
  helperText,
}: ServerDataTablePreviewProps) {
  const [requestCount, setRequestCount] = useState(0);
  const [lastQuery, setLastQuery] = useState("Waiting for first request...");
  const customCache = useMemo(
    () =>
      useCustomCache
        ? createDataTableDataSourceCache<PersonRow>({ ttl: 60_000 })
        : undefined,
    [useCustomCache],
  );
  const dataSource = useMemo<DataTableDataSource<PersonRow>>(
    () => ({
      getRows: async (params) => {
        await delay(SERVER_DATA_LATENCY_MS);
        setRequestCount((current) => current + 1);
        setLastQuery(buildServerQueryLabel(params));
        return createPersonServerRows(params, personRows, columns);
      },
    }),
    [],
  );

  return (
    <Flex style={{ flexDirection: "column", gap: 8 }}>
      <Flex align="center" style={{ gap: 16 }}>
        <Label strong>{`Network requests: ${requestCount}`}</Label>
        <Label muted>{lastQuery}</Label>
      </Flex>

      <Label muted>{helperText}</Label>

      <DataTable
        {...args}
        rows={[]}
        columns={columns}
        rowKey="id"
        dataSource={dataSource}
        dataSourceCache={customCache}
      />
    </Flex>
  );
}
const Data = ["rows", "columns", "rowKey", "storageKey"];
const Layout = [
  "layoutMode",
  "tableWidth",
  "minTableWidth",
  "maxTableHeight",
  "striped",
  "showCellBorders",
  "showActionColumns",
];
const Pagination = ["paginated", "defaultPageSize", "pageSizeOptions"];
const Search = ["searchable", "searchPlaceholder", "searchDebounce"];
const EmptyState = ["emptyMessage"];
const Selection = ["checkboxSelection", "selectedRows", "onSelectedRowsChange"];
const Sorting = ["sortField", "sortDirection", "onSortChange"];
const ColumnVisibility = [
  "manageColumns",
  "columnVisibility",
  "defaultColumnVisibility",
  "onColumnVisibilityChange",
];
const ColumnManager = ["manageColumns", "mode", "showBackdrop"];
const Pinning = [
  "pinnedColumns",
  "defaultPinnedColumns",
  "onPinnedColumnsChange",
];
const ColumnOrder = [
  "columnOrder",
  "defaultColumnOrder",
  "onColumnOrderChange",
];
const Grouping = ["columnGroups", "rowGrouping"];

const getPersonRows = (): PersonRow[] => {
  return Array.from({ length: 200 }, (_, i) => ({
    id: i + 1,
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    age: faker.number.int({ min: 18, max: 80 }),
    role: faker.helpers.arrayElement(["user", "admin", "owner"]),
    isActive: faker.datatype.boolean(),
    city: faker.location.city(),
    state: faker.location.state(),
    country: faker.location.country(),
    company: faker.company.name(),
    birth: faker.date.birthdate().toISOString().split("T")[0],
  }));
};

const personRows = getPersonRows();

const columns: DataTableColumn<PersonRow>[] = [
  {
    field: "id",
    headerName: "ID",
    width: 70,
    sortable: true,
  },
  {
    field: "firstName",
    headerName: "First name",
    sortable: true,
    fitContent: true,
  },
  {
    field: "lastName",
    headerName: "Last name",
    sortable: true,
    fitContent: true,
  },
  {
    field: "age",
    headerName: "Age",
    width: 70,
    sortable: true,
    align: "right",
  },
  {
    field: "fullName",
    headerName: "Full name",
    sortable: false,
    fitContent: true,
    valueGetter: (_, row) =>
      `${row.firstName ?? ""} ${row.lastName ?? ""}`.trim(),
  },
  {
    field: "role",
    headerName: "Role",
    sortable: true,
    fitContent: true,
  },
  {
    field: "city",
    headerName: "City",
    sortable: true,
    fitContent: true,
  },
  {
    field: "state",
    headerName: "State",
    sortable: true,
    fitContent: true,
  },
  {
    field: "country",
    headerName: "Country",
    sortable: true,
    fitContent: true,
  },
  {
    field: "company",
    headerName: "Company",
    sortable: true,
    fitContent: true,
  },
  {
    field: "birth",
    headerName: "Birth",
    sortable: true,
    width: 100,
  },
  {
    field: "actions",
    type: "actions",
    width: 50,
    align: "center",
    getActions: (row: PersonRow) => [
      {
        key: "edit",
        label: "Edit",
        icon: IconMinor.Pen,
        onClick: () => console.log("Edit action clicked"),
      },
      {
        key: "delete",
        label: "Delete",
        icon: IconMinor.TrashCan,
        destructive: true,
        disabled: row.role === "owner",
        onClick: () => console.log("Delete action clicked"),
      },
      {
        key: "impersonate",
        label: "Impersonate",
        hidden: (r: PersonRow) => !r.isActive,
        onClick: () => console.log("Impersonate action clicked"),
      },
    ],
  },
];

const spanStoryRows: SpanStoryRow[] = [
  {
    id: 1,
    region: "North America",
    team: "Core",
    metric: "Revenue",
    note: "$120k",
  },
  {
    id: 2,
    region: "North America",
    team: "Core",
    metric: "Summary: Core",
    note: "2 active deals",
  },
  {
    id: 3,
    region: "Europe",
    team: "Platform",
    metric: "Revenue",
    note: "$95k",
  },
  {
    id: 4,
    region: "Europe",
    team: "Platform",
    metric: "Summary: Platform",
    note: "1 expansion in review",
  },
];

const spanColumns: DataTableColumn<SpanStoryRow>[] = [
  {
    field: "team",
    headerName: "Team",
    fitContent: true,
    rowSpan: ({ row, rowIndex, rows }) => {
      const nextRow = rows[rowIndex + 1];

      return nextRow && nextRow.team === row.team ? 2 : undefined;
    },
  },
  {
    field: "metric",
    headerName: "Metric",
    colSpan: ({ row }) => (row.metric.startsWith("Summary") ? 2 : undefined),
    renderCell: (row, value) =>
      row.metric.startsWith("Summary") ? <Label strong>{value}</Label> : value,
  },
  {
    field: "note",
    headerName: "Note",
  },
];

const meta = {
  title: "Components/DataTable",
  component: DataTable<PersonRow>,

  args: {
    rows: [],
    columns: [],
    showCellBorders: false,
    striped: true,
    showActionColumns: true,
    columnGroups: undefined,
    rowGrouping: undefined,
    rowKey: "id",
    layoutMode: "responsive",
    tableWidth: undefined,
    minTableWidth: undefined,
    maxTableHeight: 400,
    paginated: false,
    searchPlaceholder: "Search...",
    emptyMessage: "No rows found...",
    defaultPageSize: 5,
    pageSizeOptions: [5, 10, 25],
    searchable: false,
    checkboxSelection: false,
    selectedRows: undefined,
    sortField: undefined,
    sortDirection: undefined,
    columnVisibility: undefined,
    defaultColumnVisibility: {
      role: false,
      city: false,
      state: false,
      country: false,
      company: false,
    },
    manageColumns: false,
    columnOrder: undefined,
    defaultColumnOrder: undefined,
    pinnedColumns: undefined,
    defaultPinnedColumns: { left: ["id", "firstName"], right: [] },
    mode: "portal",
    showBackdrop: false,
  },
  argTypes: {
    sortField: {
      description:
        "Controlled field used for sorting. Pair with `sortDirection` and `onSortChange`.",
      control: { type: "select" },
      options: ["id", "firstName", "lastName", "age", "fullName"],
      table: {
        category: "Sorting",
        defaultValue: { summary: "undefined" },
      },
    },
    rows: {
      description: "Table row data rendered by the component.",
      control: false,
      table: {
        category: "Data",
        defaultValue: { summary: "[]" },
      },
    },
    storageKey: {
      description:
        "Unique key used to persist user preferences in local storage. When set, column visibility, column order, and pinned columns are saved and loaded automatically.",
      control: "text",
      table: {
        category: "Data",
        defaultValue: { summary: "undefined" },
      },
    },
    columns: {
      description:
        "Column definitions describing headers, sizing, sorting, custom cell rendering, and optional body-cell merging via `rowSpan` and `colSpan`. Spans are computed only when a visible regular column defines one of those props, and they stop at row-group boundaries.",
      control: false,
      table: {
        category: "Data",
        defaultValue: { summary: "[]" },
      },
    },
    columnGroups: {
      description:
        "Optional nested header groups. Groups are matched by field and rendered across one or more extra header rows.",
      control: false,
      table: {
        category: "Grouping",
        defaultValue: { summary: "undefined" },
      },
    },
    rowGrouping: {
      description:
        "Optional row grouping configuration. Groups visible rows by one or more fields, can render custom section headers, and can collapse sections.",
      control: false,
      table: {
        category: "Grouping",
        defaultValue: { summary: "undefined" },
      },
    },
    rowKey: {
      description: "Field used as the unique key for each row.",
      table: {
        category: "Data",
        defaultValue: { summary: "id" },
      },
    },
    layoutMode: {
      description:
        "When responsive, the table stretches to the container width and uses automatic layout. When fixed, it honors explicit table sizing.",
      control: { type: "radio" },
      options: ["responsive", "fixed"],
      table: {
        category: "Layout",
        defaultValue: { summary: "responsive" },
      },
    },
    showCellBorders: {
      description:
        "Shows borders around individual cells for clearer separation.",
      control: "boolean",
      table: {
        category: "Layout",
        defaultValue: { summary: "false" },
      },
    },
    striped: {
      description:
        "Applies alternating background colors to rows for readability.",
      control: "boolean",
      table: {
        category: "Layout",
        defaultValue: { summary: "true" },
      },
    },
    showActionColumns: {
      description:
        "Renders action columns when present. Disable it to skip action-column processing entirely.",
      control: "boolean",
      table: {
        category: "Layout",
        defaultValue: { summary: "true" },
      },
    },
    tableWidth: {
      description:
        "Explicit table width used when `responsive` is disabled. Accepts a number in pixels or any valid CSS width string.",
      control: "text",
      table: {
        category: "Layout",
        defaultValue: { summary: "undefined" },
      },
    },
    minTableWidth: {
      description:
        "Minimum table width used when `responsive` is disabled. Useful for forcing horizontal scrolling while preserving column sizing.",
      control: "text",
      table: {
        category: "Layout",
        defaultValue: { summary: "undefined" },
      },
    },
    maxTableHeight: {
      description:
        "Maximum table height before vertical scrolling is applied. Accepts a number in pixels or any valid CSS height string.",
      control: "text",
      table: {
        category: "Layout",
        defaultValue: { summary: "max-content" },
      },
    },
    paginated: {
      description:
        "Shows pagination controls and slices the visible rows by page.",
      table: {
        category: "Pagination",
        defaultValue: { summary: "true" },
      },
    },
    defaultPageSize: {
      description: "Initial number of rows shown per page.",
      table: {
        category: "Pagination",
        defaultValue: { summary: "5" },
      },
    },
    pageSizeOptions: {
      description: "Available page size values shown in the paginator.",
      table: {
        category: "Pagination",
        defaultValue: { summary: "[5, 10, 25]" },
      },
    },
    dataSource: {
      description:
        "Optional server-side data source. When provided, searching, advanced filters, sorting, and pagination are delegated to `getRows`.",
      control: false,
      table: {
        category: "Pagination",
        defaultValue: { summary: "undefined" },
      },
    },
    dataSourceCache: {
      description:
        "Optional cache implementation used to store server responses by query.",
      control: false,
      table: {
        category: "Pagination",
        defaultValue: { summary: "default in-memory cache" },
      },
    },
    dataSourceCacheTtl: {
      description:
        "TTL in milliseconds for the built-in in-memory server-data cache.",
      control: "number",
      table: {
        category: "Pagination",
        defaultValue: { summary: "300000" },
      },
    },
    searchable: {
      description: "Adds a search field that filters visible rows.",
      table: {
        category: "Search",
        defaultValue: { summary: "true" },
      },
    },
    searchPlaceholder: {
      description: "Placeholder text shown in the search input.",
      table: {
        category: "Search",
        defaultValue: { summary: "Search..." },
      },
    },
    searchDebounce: {
      description:
        "Debounce delay in milliseconds applied to search input updates.",
      table: {
        category: "Search",
        defaultValue: { summary: "250" },
      },
    },
    emptyMessage: {
      description: "Message shown when there are no rows to display.",
      table: {
        category: "Empty state",
        defaultValue: { summary: "No rows found..." },
      },
    },
    checkboxSelection: {
      description:
        "Adds row selection checkboxes and a select-all header checkbox.",
      table: {
        category: "Selection",
        defaultValue: { summary: "true" },
      },
    },
    selectedRows: {
      description:
        "Controlled list of selected row keys. Use with `onSelectedRowsChange` to manage selection externally.",
      control: { type: "object" },
      table: {
        category: "Selection",
        defaultValue: { summary: "undefined" },
      },
    },
    onSelectedRowsChange: {
      description:
        "Called with the selected row keys and the selected row objects whenever selection changes.",
      control: false,
      table: {
        category: "Selection",
        defaultValue: { summary: "undefined" },
      },
    },
    sortDirection: {
      description: "Initial sort direction used with `sortField`.",
      control: { type: "select" },
      options: ["NONE", "ASC", "DESC"],
      table: {
        category: "Sorting",
        defaultValue: { summary: "undefined" },
      },
    },
    onSortChange: {
      description:
        "Called when sorting changes, with the next sort field and direction.",
      control: false,
      table: {
        category: "Sorting",
        defaultValue: { summary: "undefined" },
      },
    },
    columnVisibility: {
      description:
        "Controlled visibility map keyed by column field. `false` hides a column.",
      control: { type: "object" },
      table: {
        category: "Column visibility",
        defaultValue: { summary: "undefined" },
      },
    },
    defaultColumnVisibility: {
      description:
        "Initial visibility map when column visibility is uncontrolled.",
      control: { type: "object" },
      table: {
        category: "Column visibility",
        defaultValue: { summary: "undefined" },
      },
    },
    onColumnVisibilityChange: {
      description:
        "Called whenever column visibility changes through the column manager.",
      control: false,
      table: {
        category: "Column visibility",
        defaultValue: { summary: "undefined" },
      },
    },
    manageColumns: {
      description:
        "Shows a column management button in the header that allows toggling column visibility, changing column order, and pinning columns.",
      control: "boolean",
      table: {
        category: "Column manager",
        defaultValue: { summary: "false" },
      },
    },
    columnOrder: {
      description:
        "Controlled array describing the rendered column order by field id.",
      control: { type: "object" },
      table: {
        category: "Column order",
        defaultValue: { summary: "undefined" },
      },
    },
    defaultColumnOrder: {
      description: "Initial column order when ordering is uncontrolled.",
      control: { type: "object" },
      table: {
        category: "Column order",
        defaultValue: { summary: "undefined" },
      },
    },
    onColumnOrderChange: {
      description:
        "Called with the next ordered list of column field ids when the order changes.",
      control: false,
      table: {
        category: "Column order",
        defaultValue: { summary: "undefined" },
      },
    },
    pinnedColumns: {
      description:
        "Controlled pinned column configuration with `left` and `right` field arrays.",
      control: { type: "object" },
      table: {
        category: "Pinning",
        defaultValue: { summary: "undefined" },
      },
    },
    defaultPinnedColumns: {
      description:
        "Initial pinned column configuration when pinning is uncontrolled.",
      control: { type: "object" },
      table: {
        category: "Pinning",
        defaultValue: { summary: "undefined" },
      },
    },
    onPinnedColumnsChange: {
      description: "Called whenever the pinned column configuration changes.",
      control: false,
      table: {
        category: "Pinning",
        defaultValue: { summary: "undefined" },
      },
    },
    showBackdrop: {
      description:
        "Shows a backdrop overlay when the column manager is open to focus attention.",
      control: "boolean",
      table: {
        category: "Column manager",
        defaultValue: { summary: "false" },
      },
    },
    mode: {
      description:
        "Determines how the column manager is rendered. `portal` renders in a React portal, while `inline` renders within the table container.",
      control: { type: "radio" },
      options: ["portal", "inline"],
      table: {
        category: "Column manager",
        defaultValue: { summary: "portal" },
      },
    },
  },
} satisfies Meta<typeof DataTable<PersonRow>>;

export default meta;
type Story<T extends Record<string, unknown> = PersonRow> = StoryObj<
  typeof DataTable<T>
>;

export const Primary: Story = {
  args: {
    mode: "inline",
    showBackdrop: true,
    maxTableHeight: "500px",
  },

  render: (args) => {
    return (
      <Flex>
        <DataTable
          {...args}
          key={args.layoutMode === "responsive" ? "responsive" : "fixed"}
          rows={personRows}
          columns={columns}
          rowKey="id"
        />
      </Flex>
    );
  },
};

export const CellSpans: Story<SpanStoryRow> = {
  args: {
    rowGrouping: {
      field: "region",
    },
    striped: false,
    showCellBorders: true,
  },
  parameters: {
    controls: {
      exclude: [
        ...Layout,
        ...Data,
        ...Pagination,
        ...Search,
        ...EmptyState,
        ...Selection,
        ...Sorting,
        ...ColumnVisibility,
        ...ColumnManager,
        ...Pinning,
        ...ColumnOrder,
        ...Pinning,
        ...Grouping,
      ],
    },
  },

  render: (args) => {
    return (
      <Flex>
        <DataTable
          {...args}
          rows={spanStoryRows}
          columns={spanColumns}
          rowKey="id"
        />
      </Flex>
    );
  },
};

export const RowGrouping: Story = {
  args: {
    striped: false,
    showCellBorders: true,
    rowGrouping: {
      fields: ["country", "state"],
      collapsible: true,
      renderGroupHeader: (
        value: DataTableGroupValue,
        rows: Record<string, unknown>[],
        collapsed: boolean,
        depth: number,
        path: DataTableGroupValue[],
      ) => (
        <Flex justify="space-between" align="center">
          <Label strong>{`${"  ".repeat(depth)}${value ?? "Ungrouped"}`}</Label>
          <Label muted>
            {collapsed
              ? "Collapsed"
              : `${rows.length} rows in ${path.join(" / ")}`}
          </Label>
        </Flex>
      ),
    },
  },
  parameters: {
    controls: {
      exclude: [
        ...Data,
        ...Pagination,
        ...Search,
        ...EmptyState,
        ...Selection,
        ...Sorting,
        ...ColumnVisibility,
        ...Pinning,
        ...ColumnOrder,
        ...Pinning,
        ...ColumnManager,
        ...Grouping,
      ],
    },
  },

  render: (args) => {
    return (
      <Flex>
        <DataTable {...args} rows={personRows} columns={columns} rowKey="id" />
      </Flex>
    );
  },
};

export const ServerData: Story = {
  name: "Remote Data / Built-in Cache",
  args: {
    paginated: true,
    searchable: true,
    searchDebounce: 300,
    maxTableHeight: 500,
    defaultPageSize: 5,
    pageSizeOptions: [5, 10, 25],
    showActionColumns: false,
    defaultPinnedColumns: undefined,
    defaultColumnVisibility: undefined,
  },
  parameters: {
    docs: {
      description: {
        story:
          "Uses `dataSource` with the built-in in-memory cache. The request counter stays stable when you revisit the same query.",
      },
    },
    controls: {
      exclude: ["rows", "dataSource", "dataSourceCache", ...Sorting],
    },
  },
  render: (args) => {
    return (
      <ServerDataTablePreview
        args={args as Partial<DataTableProps<PersonRow>>}
        helperText="Server mode uses the table query state plus the built-in cache. Revisit a page or sort/search combination to see the request count stay put."
      />
    );
  },
};
