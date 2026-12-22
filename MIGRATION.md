# Migration guide

## Card v1 → CardV2

`Card` is deprecated in favor of `CardV2`. Both are exported, but new code
should use `CardV2`.

- **Loose children:** `Card` drops loose children when sections are present.
  `CardV2` keeps loose children alongside sections. Move loose content into an
  explicit `CardV2.Section` if the ordering matters.
- **Slots are version-specific:** switch every compound slot together
  (`Card.Section` → `CardV2.Section`, `Card.Controls` → `CardV2.Controls`,
  `Card.HeadingAction` → `CardV2.HeadingAction`,
  `Card.AlertBanner` → `CardV2.AlertBanner`). Mixing v1 and v2 slots in one card
  does not work.

```diff
-import { Card } from "@almeidinha/mf-ui";
+import { CardV2 } from "@almeidinha/mf-ui";

-<Card heading="Customer">
-  <Card.Section heading="Details">…</Card.Section>
-  <Card.Controls><Button>Save</Button></Card.Controls>
-</Card>
+<CardV2 heading="Customer">
+  <CardV2.Section heading="Details">…</CardV2.Section>
+  <CardV2.Controls><Button>Save</Button></CardV2.Controls>
+</CardV2>
```

## Checkbox v1 → CheckboxV2

`Checkbox` is deprecated in favor of `CheckboxV2`.

- `Checkbox` keeps its legacy controlled behavior. `CheckboxV2` also supports
  `defaultChecked` for uncontrolled inputs.
- With `indeterminate`, the v2 cycle is `false → true → undefined → false`. An
  explicitly supplied `checked={undefined}` represents a controlled mixed
  state. Pass `onChange` to update controlled values.

```diff
-import { Checkbox } from "@almeidinha/mf-ui";
+import { CheckboxV2 } from "@almeidinha/mf-ui";

-<Checkbox checked={checked} onChange={setChecked} />
+<CheckboxV2 checked={checked} onChange={setChecked} />
```

## Codemod

`scripts/codemods/rename-v1-to-v2.mjs` renames the imports, JSX tags and slot
member expressions for you. It is a starting point: review the diff, especially
around slot ordering and controlled checkbox state.

```bash
# Preview the changes
node scripts/codemods/rename-v1-to-v2.mjs src/**/*.tsx

# Apply them
node scripts/codemods/rename-v1-to-v2.mjs src/**/*.tsx --write
```
