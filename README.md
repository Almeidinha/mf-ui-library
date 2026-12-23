<p align="center">
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="https://raw.githubusercontent.com/Almeidinha/mf-ui-library/main/.storybook/assets/mf-ui-logo-dark.svg"
    />
    <img
      src="https://raw.githubusercontent.com/Almeidinha/mf-ui-library/main/.storybook/assets/mf-ui-logo.svg"
      alt="MF UI"
      width="220"
    />
  </picture>
</p>

# mf-ui-library

A small React design system / UI component library I use across BI projects.

It’s built as a **library** (not an app): you develop and preview components in Storybook, and publish a bundled output (ESM + CJS + typings) from `dist/`.

## Tech stack

- **React + TypeScript**
- **styled-components v6** (peer dependency)
- **Build**: `tsup` (outputs ESM + CJS + `.d.ts`)
- **Docs / playground**: Storybook (Vite)
- **Tests**: Vitest (jsdom) + Testing Library
- **Storybook tests**: `@storybook/addon-vitest` + Playwright (headless browser)
- **Quality**: ESLint + `tsc` + Prettier

## Architecture

The code lives under `src/`:

- `src/foundation/` — design tokens (colors, spacing, typography, shadows)
- `src/components/` — UI components (atoms → molecules → organisms)
- `src/hooks/` — reusable React hooks
- `src/helpers/` — shared utility functions/types
- `src/theme/` — theme helpers (currently internal)

### Public API (what the package exports)

The library’s **single entry point** is `src/index.ts` (configured in `tsup.config.ts`).

The package root currently exports:

- `components/`
- `foundation/`
- `hooks/`
- `theme/`

Helpers remain internal to the repo and are not part of the public package API.

### Internal path aliases

The source uses TypeScript path aliases (e.g. `@foundations`, `@helpers`, `components/...`) for local development. Those are resolved at build time.

## Focused imports and bundle size

The package root remains supported. Applications can also import focused entry
points to avoid loading unrelated components:

```tsx
import { Button } from "@almeidinha/mf-ui/button";
import { BellIcon } from "@almeidinha/mf-ui/icons";
import { useToggle } from "@almeidinha/mf-ui/hooks";
import { Tabs } from "@almeidinha/mf-ui/tabs";
```

Every top-level component folder is an entry point (for example `accordion`,
`select`, `date-picker`, `chart`, `data-grid`, `data-table`, `tabs`, `tree-view`,
`toast`, `drawer`, `modal`, `table`, `slider`), plus `foundation`, `hooks`, and
`theme`. The list is generated from the source tree by `scripts/entries.mjs`;
run `pnpm sync:exports` after adding or renaming a component folder and
`pnpm test:exports` to verify `package.json` is in sync. Subpath types resolve to
the single bundled `dist/index.d.ts`.

Use named icon components such as `BellIcon` and `ArrowRightMinorIcon` for tree
shaking; `Icon.Bell` and `IconMinor.ArrowRight` remain supported for
compatibility.

React, React DOM, and styled-components are external peers. Calendar, charting,
slider, virtualization, and `date-fns` packages are **optional peers**: install
the ones your app uses (for example `recharts` for `chart`/`slider`,
`react-virtuoso` for `data-grid`/`select`, `react-multi-date-picker` and
`date-fns` for `date-picker`, `react-compound-slider` for `slider`). They remain
external to the build. Both ESM and CommonJS output share chunks, so copy the
entire `dist/` directory when using the build directly. styled-components 6.3.10
has an upstream Node import bug; use another supported v6 release (development
and package tests use 6.3.11).

To verify the actual npm artifact in temporary React 18 and React 19 consumers:

```bash
pnpm build
pnpm test:package
```

This packs locally without publishing, installs only the package and its peers,
and checks native ESM, CommonJS, subpath imports, consumer TypeScript declarations,
ref lifecycle behavior, and the size of a single-icon bundle. It requires network
access to install dependencies and removes its temporary consumers afterward.

## Component compatibility and migration

`Card` and `Checkbox` retain their existing exports and contracts. New code can
use `CardV2` and `CheckboxV2`; there is no scheduled removal of the legacy names.
Both versions now share their common presentation and behavior internally.

- `Card` omits loose children when sections exist. `CardV2` preserves loose
  children alongside sections. Move loose content into explicit `Card.Section`
  slots before migrating if the ordering matters. Switch all compound slots to
  the corresponding V2 slots together; slot identities are version-specific.
- `Checkbox` retains its legacy controlled behavior. `CheckboxV2` supports
  `defaultChecked` for uncontrolled inputs. With `indeterminate`, the cycle is
  `false → true → undefined → false`; an explicitly supplied `checked={undefined}`
  represents a controlled mixed state. Pass `onChange` to update controlled values.

The default server-data cache keeps up to 100 query responses, evicts the least
recently used entry, and prunes expired responses on reads and writes. Customize
`createDataTableDataSourceCache({ ttl, maxEntries })` for different limits;
`maxEntries: 0` disables storage. Custom cache implementations own their eviction
policy. Cache identity follows the `dataSource` object, which should remain
stable between renders for the same backend.

## Development guide

### Prerequisites

- Node.js installed (recommended: `nvm`, this repo includes a `.nvmrc`)
- `pnpm` (this repo pins a `packageManager` version in `package.json`)

If you use `nvm`:

```bash
nvm install
nvm use
```

### Install

```bash
pnpm install
```

### Build (library output)

Builds `dist/` (ESM + CJS + source maps + TypeScript declarations):

```bash
pnpm build
```

### Watch mode (dev build)

Continuously rebuilds `dist/` on changes:

```bash
pnpm dev
```

### Run Storybook (component playground)

Starts Storybook on port `6006`:

```bash
pnpm storybook
```

Build static Storybook:

```bash
pnpm build-storybook
```

The static build is deployed to GitHub Pages by the
[Storybook workflow](.github/workflows/storybook.yml) on every push to `main`.
Enable Pages with the **GitHub Actions** source in the repository settings.
Once deployed it is available at
https://almeidinha.github.io/mf-ui-library/.

## Publishing

Versions and changelogs are managed with
[Changesets](https://github.com/changesets/changesets). Releases are published to
npm by the [Publish workflow](.github/workflows/publish.yml) when a version tag
matching `v*.*.*` is pushed to GitHub. Pushing commits to `main` does not publish
a release.

The workflow installs dependencies from the frozen lockfile, runs typechecking,
ESLint, lint configuration checks, and unit tests, then builds the library and
publishes `@almeidinha/mf-ui` with public access. The package includes `dist/`,
with ESM, CommonJS, and TypeScript declarations.

### Release steps

1. Add a changeset with every user-facing change and commit it with the change:

   ```bash
   pnpm changeset
   ```

   Pick the bump (`patch`, `minor`, `major`) and describe the change. `pnpm
   changeset:status` shows what is pending against `main`.

2. On `main`, the [Release workflow](.github/workflows/release.yml) opens or
   updates a **Version Packages** pull request. Merging it bumps `package.json`
   and writes `CHANGELOG.md`. The repository must allow GitHub Actions to create
   pull requests (**Settings → Actions → General → Workflow permissions**). The
   workflow only opens the version PR; it never publishes.

3. When the release is ready, merge the Version Packages PR, pull `main`, and tag
   the merged version:

   ```bash
   git pull
   git tag v3.0.0
   git push origin v3.0.0
   ```

Use the version from `package.json` in the tag (`v3.0.0` for `3.0.0`). Push only
the release tag you intend to publish, not all local tags.

### Authentication and verification

The workflow uses [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/)
with GitHub Actions OIDC. It grants `id-token: write`, installs npm 11 (trusted
publishing requires npm 11.5.1 or later), and runs `npm publish`. No stored npm
token is used for publishing.

In the npm package settings, configure an active GitHub Actions trusted publisher:

- Organization or user: `Almeidinha`
- Repository: `mf-ui-library`
- Workflow filename: `publish.yml` (without the directory path)
- Environment: leave blank; this workflow does not declare a GitHub environment
- Allowed actions: enable direct publishing with `npm publish`

If npm marks the publisher as expired, delete that expired configuration and add
a new one with the values above. The package can keep its setting that requires
2FA and disallows bypass-2FA tokens.

After pushing the tag, check the **Publish** run in the repository's **Actions**
tab. Once it succeeds, verify the release:

```bash
pnpm view @almeidinha/mf-ui@<version> version
```

The tag must match the package version (`v3.0.0` for `3.0.0`). npm does not allow
republishing an existing version. If validation or publishing fails, inspect the
workflow logs before creating another release; first check whether the version
was already published.

## Testing

### Unit tests

Runs unit tests (Vitest “unit” project):

```bash
pnpm test
```

With coverage (thresholds are enforced):

```bash
pnpm test:coverage
```

### Storybook tests

Runs Storybook-linked tests in a headless browser (Vitest “storybook” project):

```bash
pnpm test:storybook
```

First run may require installing Playwright browsers:

```bash
pnpm playwright install
```

## Linting & formatting

Typecheck + ESLint:

```bash
pnpm lint
```

Linting covers source, tests, stories, and tooling configuration. Type-aware rules
use `tsconfig.eslint.json`. `prefer-const` warns in production code and is disabled
in tests and stories.

Check lint configuration scopes and rule behavior:

```bash
pnpm test:lint
```

Auto-fix ESLint:

```bash
pnpm lint:fix
```

Format:

```bash
pnpm lint:format   # write
pnpm format:check  # verify (used in CI)
```

## Theming

Wrap the app in `ThemeProvider` to get light/dark tokens as CSS variables. It
follows the OS setting by default; pass `mode="light" | "dark"` to force one, or
`mode="system"` explicitly. `density` (`compact`, `comfortable`, `spacious`)
scales spacing for data-heavy layouts, and `themeTransition` cross-fades colors
for a moment when the mode changes.

Use `createMfUITheme` to override individual tokens without replacing the whole
theme:

```tsx
import { ThemeProvider, createMfUITheme } from "@almeidinha/mf-ui/theme";

const brandTheme = createMfUITheme({
  colors: { primary: "#7c3aed" },
  semanticColors: { Actions: { Primary: { Default: "#7c3aed" } } },
});

export const App = () => (
  <ThemeProvider theme={brandTheme}>
    <YourApp />
  </ThemeProvider>
);
```

## Example (using foundation tokens)

```tsx
import styled from "styled-components";
import { Borders, Padding, Surface } from "@almeidinha/mf-ui";

export const Panel = styled.div`
  background: ${Surface.Default.Default};
  border: 1px solid ${Borders.Default.Muted};
  padding: ${Padding.m};
`;
```
