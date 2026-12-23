# Migration guide

## 3.x → 4.0: Card and Checkbox

The legacy `Card` and `Checkbox` implementations were removed in 4.0.

- `Card` and `CardV2` now export the same v2 card, including its
  `Section`, `Controls`, `AlertBanner` and `HeadingAction` slots.
- `Checkbox` and `CheckboxV2` now export the same v2 checkbox.

The `*V2` aliases still work, so code that already used them needs no import
change. Code that used the v1 names keeps the same imports but gets the v2
behavior:

### Card

- **Loose children:** the v1 card dropped loose children when sections were
  present. The v2 card keeps them. If the ordering matters, move loose content
  into an explicit `Card.Section`.
- **Slots:** `Card.Section`, `Card.Controls`, `Card.AlertBanner` and
  `Card.HeadingAction` are the v2 slots. Mixing slots from different versions
  in one card is not supported (and no longer possible).

```diff
-<Card heading="Customer">
-  <Card.Section heading="Details">…</Card.Section>
-  <Card.Controls><Button>Save</Button></Card.Controls>
-</Card>
+<Card heading="Customer">
+  <Card.Section heading="Details">…</Card.Section>
+  <Card.Controls><Button>Save</Button></Card.Controls>
+</Card>
```

### Checkbox

- `defaultChecked` is supported for uncontrolled inputs.
- With `indeterminate`, the cycle is `false → true → undefined → false`. An
  explicitly supplied `checked={undefined}` represents a controlled mixed
  state. Pass `onChange` to update controlled values.
- `onChange` receives `boolean | undefined` (the mixed state) instead of only
  `boolean`.

```diff
-<Checkbox checked={checked} onChange={setChecked} />
+<Checkbox checked={checked} onChange={(next) => setChecked(next === true)} />
```

### Codemod

`scripts/codemods/rename-v1-to-v2.mjs` renames imports, JSX tags and slot
members to the `*V2` aliases. It is optional in 4.0 (the canonical names point
at v2 already) but harmless, and useful if you want to be explicit.

```bash
node scripts/codemods/rename-v1-to-v2.mjs src/**/*.tsx --write
```
