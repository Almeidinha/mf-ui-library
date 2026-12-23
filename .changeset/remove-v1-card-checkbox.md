---
"@almeidinha/mf-ui": major
---

Remove the legacy `Card` and `Checkbox` implementations. `Card` and `CardV2` now both export the v2 card (with its `Section`, `Controls`, `AlertBanner` and `HeadingAction` slots), and `Checkbox` and `CheckboxV2` both export the v2 checkbox (supporting `defaultChecked` and the three-state `indeterminate` cycle). See `MIGRATION.md`.
