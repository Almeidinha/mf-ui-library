---
layout: home

hero:
  name: MF UI
  text: React design system for data-heavy BI interfaces
  tagline: Tokens, accessible components, theming and density - built for dashboards and analytics.
  actions:
    - theme: brand
      text: Get started
      link: /getting-started
    - theme: alt
      text: Storybook
      link: https://almeidinha.github.io/mf-ui-library/
    - theme: alt
      text: GitHub
      link: https://github.com/Almeidinha/mf-ui-library

features:
  - title: Data-first
    details: DataTable, DataGrid, QueryBuilder, SavedViews and a server data source with caching.
  - title: Accessible
    details: Keyboard patterns, focus management and an axe-checked Storybook suite.
  - title: Themeable
    details: Light and dark modes, partial token overrides and three density levels.
  - title: Typed
    details: Strict TypeScript, per-component entry points and one declaration bundle.
---

## Why MF UI

MF UI is a component library for interfaces that live on tables, filters and charts.
It ships the boring-but-critical pieces - a virtualized data grid, a query builder,
saved views, menus, overlays and forms - with consistent tokens and accessibility.

```tsx
import { Button, ThemeProvider } from "@almeidinha/mf-ui";

export const App = () => (
  <ThemeProvider mode="system" density="comfortable">
    <Button variant="primary">Save</Button>
  </ThemeProvider>
);
```
