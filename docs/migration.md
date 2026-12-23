# Migration

## 3.x → 4.0: Card and Checkbox

The legacy `Card` and `Checkbox` implementations were removed in 4.0.

- `Card` and `CardV2` now export the same v2 card, including its slots.
- `Checkbox` and `CheckboxV2` now export the same v2 checkbox.

The `*V2` aliases still work, so existing imports keep working but get the v2
behavior.

### Card

- Loose children are now kept alongside sections (v1 dropped them). Move them
  into an explicit `Card.Section` if ordering matters.
- `Card.Section`, `Card.Controls`, `Card.AlertBanner` and `Card.HeadingAction`
  are the v2 slots.

### Checkbox

- `defaultChecked` is supported for uncontrolled inputs.
- With `indeterminate`, the cycle is `false → true → undefined → false`.
- `onChange` receives `boolean | undefined` (the mixed state).

## Codemod

```bash
# Preview
node scripts/codemods/rename-v1-to-v2.mjs src/**/*.tsx

# Apply
node scripts/codemods/rename-v1-to-v2.mjs src/**/*.tsx --write
```

The codemod renames imports, JSX tags and slot members. Review the diff -
slot ordering and controlled checkbox state may still need manual changes.

The full guide lives in
[MIGRATION.md](https://github.com/Almeidinha/mf-ui-library/blob/main/MIGRATION.md).
