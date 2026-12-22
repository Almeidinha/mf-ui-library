# Data tools

MF UI ships the pieces most BI screens rebuild from scratch.

## DataTable and DataGrid

- **DataTable** (`/data-table`) renders a semantic `<table>` with sorting,
  search, pagination, column visibility/order/pinning, row grouping, cell and
  column spans, and advanced filters.
- **DataGrid** (`/data-grid`) is the virtualized renderer for very large data
  sets, built on the same `table-core` engine.

```tsx
import { DataTable } from "@almeidinha/mf-ui/data-table";

<DataTable
  rows={rows}
  columns={[
    { field: "name", headerName: "Name", sortable: true },
    { field: "status", headerName: "Status" },
  ]}
  rowKey="id"
  searchable
  paginated
/>;
```

### Server data

Pass a `dataSource` instead of `rows` to fetch pages from your backend. The
built-in cache is an LRU (100 entries by default) with a TTL:

```tsx
<DataTable
  columns={columns}
  dataSource={async ({ page, pageSize, sort, search, filters }) => {
    const response = await api.list({ page, pageSize, sort, search, filters });
    return { rows: response.items, total: response.total };
  }}
/>
```

## QueryBuilder

Build a nested AND/OR filter tree with typed fields:

```tsx
import { QueryBuilder, matchesQuery } from "@almeidinha/mf-ui/query-builder";

<QueryBuilder fields={fields} onChange={setQuery} />;

const visibleRows = rows.filter((row) => matchesQuery(row, query, fields));
```

`toDataTableAdvancedFilters(query)` converts the tree into DataTable advanced
filters, returning conditions the flat filter model can't express.

## SavedViews

Capture named snapshots of table state (columns, sort, filters, …) with
optional localStorage persistence:

```tsx
import { SavedViewsMenu, useSavedViews } from "@almeidinha/mf-ui/saved-views";

const savedViews = useSavedViews<TableViewState>({
  storageKey: "team-directory-views",
  onApply: (view) => restoreTableState(view.state),
});

<SavedViewsMenu
  views={savedViews.views}
  activeViewId={savedViews.activeViewId}
  onSelect={(view) => savedViews.applyView(view.id)}
  onSave={(name) => savedViews.saveView(name, currentState)}
  onRename={savedViews.renameView}
  onDelete={savedViews.deleteView}
/>;
```

## Command palette

`CommandPalette` provides a keyboard-first launcher with grouped commands,
shortcuts, loading and empty states.
