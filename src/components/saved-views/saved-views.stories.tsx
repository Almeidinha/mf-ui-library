import type { Meta, StoryObj } from "@storybook/react-vite";
import type { DataTableColumnVisibility } from "components/data-table";
import { DataTable, DataTableColumn } from "components/data-table";
import { Flex } from "components/layout";
import { Gap, Padding } from "foundation/spacing";
import { SortDirection } from "helpers/table-helpers";
import { useState } from "react";

import { SavedViewsMenu } from "./saved-views";
import { useSavedViews } from "./use-saved-views";

type Person = {
  id: number;
  name: string;
  role: string;
  country: string;
  status: string;
};

const columns: DataTableColumn<Person>[] = [
  { field: "name", headerName: "Name", sortable: true },
  { field: "role", headerName: "Role", sortable: true },
  { field: "country", headerName: "Country", sortable: true },
  { field: "status", headerName: "Status" },
];

const rows: Person[] = [
  {
    id: 1,
    name: "Alice",
    role: "Engineer",
    country: "Brazil",
    status: "Active",
  },
  {
    id: 2,
    name: "Bruno",
    role: "Designer",
    country: "Brazil",
    status: "Active",
  },
  { id: 3, name: "Chen", role: "Analyst", country: "China", status: "Away" },
  { id: 4, name: "Dana", role: "Manager", country: "Canada", status: "Active" },
  {
    id: 5,
    name: "Eli",
    role: "Engineer",
    country: "Mexico",
    status: "Inactive",
  },
];

type TableViewState = {
  columnVisibility?: DataTableColumnVisibility;
  sortField: string | null;
  sortDirection: SortDirection;
};

const statusPreviewStyle = {
  margin: 0,
  padding: Padding.s,
  borderRadius: 8,
  background: "var(--mfui-color-surface-default-muted)",
  fontSize: 12,
  overflow: "auto",
} as const;

function SavedViewsDemo() {
  const [columnVisibility, setColumnVisibility] = useState<
    DataTableColumnVisibility | undefined
  >(undefined);
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("NONE");

  const currentState: TableViewState = {
    columnVisibility,
    sortField,
    sortDirection,
  };

  const savedViews = useSavedViews<TableViewState>({
    storageKey: "mfui-saved-views-demo",
    onApply: (view) => {
      setColumnVisibility(view.state.columnVisibility);
      setSortField(view.state.sortField);
      setSortDirection(view.state.sortDirection);
    },
  });

  return (
    <Flex column gap={Gap.s}>
      <Flex justify="space-between" align="center" gap={Gap.s}>
        <strong>Team directory</strong>

        <SavedViewsMenu<TableViewState>
          views={savedViews.views}
          activeViewId={savedViews.activeViewId}
          onSelect={(view) => savedViews.applyView(view.id)}
          onSave={(name) => savedViews.saveView(name, currentState)}
          onRename={savedViews.renameView}
          onDelete={savedViews.deleteView}
          onReset={() => {
            setColumnVisibility(undefined);
            setSortField(null);
            setSortDirection("NONE");
            savedViews.clearActiveView();
          }}
        />
      </Flex>

      <DataTable
        rows={rows}
        columns={columns}
        rowKey="id"
        paginated={false}
        searchable={false}
        manageColumns
        columnVisibility={columnVisibility}
        onColumnVisibilityChange={setColumnVisibility}
        sortField={sortField}
        sortDirection={sortDirection}
        onSortChange={(field, direction) => {
          setSortField(field);
          setSortDirection(direction);
        }}
      />

      <pre style={statusPreviewStyle}>
        {JSON.stringify(currentState, null, 2)}
      </pre>
    </Flex>
  );
}

const meta = {
  title: "Components/SavedViews",
  component: SavedViewsDemo,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { SavedViewsMenu, useSavedViews } from "@almeidinha/mf-ui/saved-views";

const savedViews = useSavedViews<TableState>({
  storageKey: "team-directory-views",
  onApply: (view) => restoreTableState(view.state),
});

<SavedViewsMenu
  views={savedViews.views}
  activeViewId={savedViews.activeViewId}
  onSelect={(view) => savedViews.applyView(view.id)}
  onSave={(name) => savedViews.saveView(name, currentTableState)}
  onRename={savedViews.renameView}
  onDelete={savedViews.deleteView}
/>
\`\`\`

\`useSavedViews\` is generic: store whatever defines your view (column
visibility, order, pinning, sort, filters, page size). Pass \`storageKey\` to
persist to localStorage, or \`views\`/\`onViewsChange\` to control it yourself.

        `,
      },
    },
  },
} satisfies Meta<typeof SavedViewsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithDataTable: Story = {};
