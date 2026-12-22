# Migration

## Card v1 → CardV2

`Card` is deprecated in favor of `CardV2`.

- `Card` drops loose children when sections exist; `CardV2` keeps them.
- Slots are version-specific: switch `Card.Section`, `Card.Controls`,
  `Card.HeadingAction` and `Card.AlertBanner` together.

## Checkbox v1 → CheckboxV2

`Checkbox` is deprecated in favor of `CheckboxV2`.

- `CheckboxV2` adds `defaultChecked` for uncontrolled inputs.
- With `indeterminate`, the v2 cycle is `false → true → undefined → false`.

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
