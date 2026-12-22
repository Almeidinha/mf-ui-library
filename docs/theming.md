# Theming & density

## ThemeProvider

```tsx
import { ThemeProvider } from "@almeidinha/mf-ui";

<ThemeProvider mode="system">…</ThemeProvider>;
```

- `mode`: `"light"`, `"dark"` or `"system"` (follows the OS).
- `theme`: a complete `MfUITheme` object, e.g. from `createMfUITheme`.
- `density`: `"compact"`, `"comfortable"` or `"spacious"`.
- `themeTransition`: briefly cross-fades colors when the mode changes.

`ThemeProvider` writes every token to `:root` as a CSS variable
(`--mfui-color-actions-primary-default`, `--mfui-shadow-shadowmd`, …), so any
component or custom CSS can consume them.

## Partial overrides

`createMfUITheme` deep-merges overrides over the light or dark defaults:

```tsx
import { createMfUITheme, ThemeProvider } from "@almeidinha/mf-ui";

const brandTheme = createMfUITheme({
  colors: { primary: "#7c3aed" },
  semanticColors: { Actions: { Primary: { Default: "#7c3aed" } } },
});

<ThemeProvider theme={brandTheme}>…</ThemeProvider>;
```

The overridden tokens flow into the CSS variables, so every component picks
them up.

## Density

Density scales spacing tokens without changing component code:

```tsx
<ThemeProvider density="compact">…</ThemeProvider>
```

Or nest it anywhere:

```tsx
import { DensityProvider, useDensity } from "@almeidinha/mf-ui/theme";

<DensityProvider density="spacious">…</DensityProvider>;

const { density, scale } = useDensity();
```

Tables, grids, buttons and menu rows read `--mfui-density-scale`. Use
`withDensity("8px")` from `helpers` if you build your own spacing-aware styles
(helpers are internal to the repo, not exported by the package).

## Using tokens directly

```tsx
import styled from "styled-components";
import { Borders, Padding, Surface } from "@almeidinha/mf-ui";

const Panel = styled.div`
  background: ${Surface.Default.Default};
  border: 1px solid ${Borders.Default.Muted};
  padding: ${Padding.m};
`;
```
