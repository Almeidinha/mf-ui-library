# @almeidinha/mf-ui

## 4.0.0

### Major Changes

- 83ea472: Remove the legacy `Card` and `Checkbox` implementations. `Card` and `CardV2` now both export the v2 card (with its `Section`, `Controls`, `AlertBanner` and `HeadingAction` slots), and `Checkbox` and `CheckboxV2` both export the v2 checkbox (supporting `defaultChecked` and the three-state `indeterminate` cycle). See `MIGRATION.md`.

## 3.0.0

### Major Changes

- be601ea: Charting, calendar, slider, virtualization and `date-fns` packages are now optional peer dependencies instead of regular dependencies. Install the peers your app uses: `recharts` for chart/slider, `react-virtuoso` for data-grid/select, `react-multi-date-picker` and `date-fns` for date-picker, and `react-compound-slider` for slider.

### Minor Changes

- Add `variant`/`size` props to Button (the boolean flags are deprecated), a loading state to Select, open/close delays to Tooltip, and `matchesQuery`/`toDataTableAdvancedFilters` for QueryBuilder. Every component folder is now its own subpath backed by one declaration bundle. Icons are decorative by default and accessibility was improved across menus, tables, drawers, toasts, date pickers and pagination.
- Add EmptyState, Combobox, QueryBuilder, SavedViews, Breadcrumbs, SegmentedControl, StatCard, HoverCard, FileUpload, CopyButton, InlineEdit, Timeline, Sparkline, ColorPicker, ResizablePanes, TransferList, DashboardGrid, ContextMenu and NotificationCenter.
- Add `createMfUITheme` for partial theme overrides, `DensityProvider`/`useDensity` with compact, comfortable and spacious spacing, and a `themeTransition` option that cross-fades colors when the theme mode changes.
