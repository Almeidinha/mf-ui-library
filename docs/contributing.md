# Contributing

## Setup

```bash
nvm use
pnpm install
```

## Development

| Command | What it does |
| --- | --- |
| `pnpm storybook` | Component playground on port 6006 |
| `pnpm dev` | Watch build of `dist/` |
| `pnpm build` | ESM + CJS + declarations |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm test:coverage` | Unit tests with enforced coverage thresholds |
| `pnpm test:storybook` | Storybook tests + a11y checks in a browser |
| `pnpm lint` | `tsc` + ESLint |
| `pnpm format:check` | Prettier check |
| `pnpm test:exports` | Verifies `package.json` exports match the source tree |
| `pnpm test:package` | Packs and installs the artifact in React 18/19 consumers |
| `pnpm visual:test` | Visual regression against committed baselines |

## Conventions

- One controls-driven story per component; add more only for distinct behavior.
- Every folder under `src/components` with an `index` file becomes a subpath;
  run `pnpm sync:exports` after adding or renaming one.
- Keep components accessible: keyboard support, focus management and labels.
- Add a changeset for user-facing changes:

```bash
pnpm changeset
```

## Release flow

1. Merge changes with their changesets.
2. The Release workflow opens a **Version Packages** PR.
3. Merge it, tag `vX.Y.Z` and push the tag - the Publish workflow releases it.

## Docs

This site lives in `docs/` (VitePress):

```bash
pnpm docs:dev
pnpm docs:build
```
