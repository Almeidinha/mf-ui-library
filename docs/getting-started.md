# Getting started

## Install

```bash
pnpm add @almeidinha/mf-ui styled-components react react-dom
```

React 18 or 19 is supported. `styled-components` v6 is a peer dependency.

Heavy integrations are **optional peers** - install the ones your app uses:

| Feature | Peer |
| --- | --- |
| `chart`, `slider` graph | `recharts` |
| `data-grid`, `select` | `react-virtuoso` |
| `date-picker` | `react-multi-date-picker`, `date-fns` |
| `slider` | `react-compound-slider` |

```bash
pnpm add recharts react-virtuoso react-multi-date-picker date-fns
```

## Quick start

```tsx
import { Button, ThemeProvider } from "@almeidinha/mf-ui";

export function App() {
  return (
    <ThemeProvider mode="system">
      <Button variant="primary">Save</Button>
    </ThemeProvider>
  );
}
```

`ThemeProvider` injects the design tokens as CSS variables and sets
`color-scheme`. It follows the OS by default (`mode="system"`), or force
`mode="light"` / `mode="dark"`.

## Entry points

Import from the package root, or from a focused subpath to keep bundles small:

```tsx
import { Button } from "@almeidinha/mf-ui/button";
import { DataTable } from "@almeidinha/mf-ui/data-table";
import { useToggle } from "@almeidinha/mf-ui/hooks";
```

Every component folder is a subpath (`combobox`, `query-builder`, `saved-views`,
`tabs`, `tree-view`, …), plus `foundation`, `hooks` and `theme`.
See the `exports` map in `package.json` for the full list.

## Next.js and React Server Components

The package ships `"use client"` directives on the entries that use hooks or
browser APIs. `foundation` and `icons` are server-safe.
