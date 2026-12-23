# Components

Every component is also its own entry point - use the subpath in the table to
keep bundles small. Live examples and controls are in
[Storybook](https://almeidinha.github.io/mf-ui-library/).

## Foundation

| Export | Entry |
| --- | --- |
| Colors, spacing, typography, shadows, radii, motion, breakpoints, z-index | `foundation` |
| `ThemeProvider`, `createMfUITheme`, `DensityProvider`, `useDensity` | `theme` |
| Hooks (`useToggle`, `useMediaQuery`, `useDebounce`, …) | `hooks` |

## Layout & typography

| Component | Entry |
| --- | --- |
| `Box`, `Flex`, `Stack`, `Grid`, `Paper`, `Container`, `LeftRightLayout` | `layout` |
| `Typography`, `Body`, `BodyLarge`, `Label`, `Caption`, headings | `typography` |
| `Divider` | `divider` |
| `ResizablePanes` | `resizable-panes` |
| `DashboardGrid` | `dashboard-grid` |
| `Kbd` | `kbd` |
| `CopyButton` | `copy-button` |
| `CodeBlock` | `code-block` |
| `List` | `list` |
| `InlineEdit` | `inline-edit` |

## Forms

| Component | Entry |
| --- | --- |
| `InputField`, `InputText`, `InputNumber` | `input-field` |
| `TextArea` | `text-area` |
| `Select` | `select` |
| `Combobox` | `combobox` |
| `Checkbox`, `CheckboxV2` | `checkbox` |
| `RadioButton`, `ChoiceList`, `MultiChoiceList` | `radio-button`, `organisms` |
| `Switch` | `switch` |
| `SegmentedControl` | `segmented-control` |
| `Rating` | `rating` |
| `ColorPicker` | `color-picker` |
| `TransferList` | `transfer-list` |
| `FormField` | `form-field` |
| `FileUpload` | `file-upload` |
| `QueryBuilder` | `query-builder` |

## Data display

| Component | Entry |
| --- | --- |
| `DataTable` | `data-table` |
| `DataGrid` | `data-grid` |
| `Table` | `table` |
| `Chart` | `chart` |
| `Carousel` | `carousel` |
| `Pagination` | `pagination` |
| `Badge`, `Tag`, `Flag`, `Avatar`, `Thumbnail` | `badge`, `tag`, `flag`, `molecules`, `thumbnail` |
| `StatCard` | `stat-card` |
| `TreeView` | `tree-view` |
| `Timeline` | `timeline` |
| `Sparkline` | `sparkline` |
| `Heatmap` | `heatmap` |
| `ProgressBar`, `Spinner`, `Skeleton` | `progress-bar`, `spinner`, `skeleton` |

## Overlays & navigation

| Component | Entry |
| --- | --- |
| `Modal`, `Drawer`, `Popover`, `Tooltip`, `HoverCard`, `Overlay` | `modal`, `drawer`, `popover`, `tooltip`, `hover-card`, `overlay` |
| `Menu`, `SimpleMenu`, `CommandPalette`, `ContextMenu`, `Menubar` | `menu`, `molecules`, `command-palette`, `context-menu`, `menubar` |
| `Tabs`, `Accordion` | `tabs`, `accordion` |
| `Breadcrumbs` | `breadcrumbs` |
| `Toast` + `useToast` | `toast` |
| `NotificationCenter` | `notification-center` |
| `SavedViewsMenu`, `useSavedViews` | `saved-views` |
| `ScrollArea` | `scroll-area` |
| `Transition`, `Fade`, `Slide`, `Grow`, `Zoom`, `Collapse` | `transitions` |
