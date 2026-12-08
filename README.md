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

## Publishing

Releases are published to npm by the [Publish workflow](.github/workflows/publish.yml)
when a version tag matching `v*.*.*` is pushed to GitHub. Pushing commits to `main`
does not publish a release. The commit message does not trigger publishing.

The workflow installs dependencies from the frozen lockfile, runs typechecking,
ESLint, lint configuration checks, and unit tests, then builds the library and
publishes `@almeidinha/mf-ui` with public access. The package includes `dist/`,
with ESM, CommonJS, and TypeScript declarations.

### Release steps

1. Update `package.json` to a new, unpublished version. For future minor releases,
   run `pnpm version minor --no-git-tag-version`. The current release has already
   been bumped to `2.1.0`, so skip this step when releasing it.
2. Commit the version change and any release changes, then tag that commit.
3. Push the commit and the specific release tag to trigger publishing.

For the current `2.1.0` release, after reviewing and committing the other changes:

```bash
git add package.json README.md
git commit -m "release: v2.1.0"
git tag v2.1.0
git push origin main
git push origin v2.1.0
```

For future releases, replace `2.1.0` in the commit message and tag with the version
in `package.json`. Commit `pnpm-lock.yaml` too if dependency changes updated it;
a package version bump alone does not require a pnpm lockfile change. Push only
the release tag you intend to publish, rather than all local tags.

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
pnpm view @almeidinha/mf-ui@2.1.0 version
```

The tag must match the package version (`v2.1.0` for `2.1.0`). npm does not allow
republishing an existing version. If validation or publishing fails, inspect the
workflow logs before creating another release; first check whether the version
was already published.

## Testing

### Unit tests

Runs unit tests (Vitest “unit” project):

```bash
pnpm test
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

Format only:

```bash
pnpm lint:format
```

## Example (using foundation tokens)

```tsx
import styled from "styled-components";
import { Borders, Padding, Surface } from "@almeidinha/mfui";

export const Panel = styled.div`
  background: ${Surface.Default.Default};
  border: 1px solid ${Borders.Default.Subdued};
  padding: ${Padding.m};
`;
```
