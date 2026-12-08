import assert from "node:assert/strict";

import { ESLint } from "eslint";

// These probes lint multiple in-memory versions of the same file. CI's
// single-run optimization can reuse the on-disk AST instead of the probe text.
// Keep watch-style parsing for this harness; normal linting stays optimized.
const eslint = new ESLint({
  cache: false,
  overrideConfig: {
    languageOptions: {
      parserOptions: { disallowAutomaticSingleRunInference: true },
    },
  },
});
const productionFile = "src/components/card/card.tsx";
const testFile = "src/components/card/card.test.tsx";
const storyFile = "src/components/card/card.stories.tsx";

for (const [file, severity] of [
  [productionFile, 1],
  [testFile, 0],
  [storyFile, 0],
]) {
  const config = await eslint.calculateConfigForFile(file);
  assert.equal(
    config.rules["prefer-const"][0],
    severity,
    `${file}: prefer-const severity`,
  );
}

for (const file of [
  "eslint.config.mts",
  "tsup.config.ts",
  "vitest.config.ts",
  "vitest.setup.ts",
  ".storybook/main.ts",
  ".storybook/preview.ts",
  ".storybook/vitest.setup.ts",
]) {
  assert.equal(
    await eslint.isPathIgnored(file),
    false,
    `${file} must be linted`,
  );
  const config = await eslint.calculateConfigForFile(file);
  assert.notEqual(
    config.languageOptions.globals.process,
    undefined,
    `${file}: Node globals`,
  );
}

for (const file of [
  "dist/index.js",
  "storybook-static/index.js",
  "coverage/index.js",
  ".pnpm-store/example.ts",
  ".vite/example.js",
]) {
  assert.equal(
    await eslint.isPathIgnored(file),
    true,
    `${file} must be ignored`,
  );
}

const probes = [
  {
    name: "const preference warns in production",
    file: productionFile,
    code: "export function example() { let value = 1; return value; }",
    rule: "prefer-const",
    severity: 1,
  },
  {
    name: "let is allowed in tests",
    file: testFile,
    code: "export function example() { let value = 1; return value; }",
    rule: "prefer-const",
    severity: 0,
  },
  {
    name: "let is allowed in stories",
    file: storyFile,
    code: 'export default { title: "Probe" }; export const Primary = { render() { let value = 1; return <span>{value}</span>; } };',
    rule: "prefer-const",
    severity: 0,
  },
  {
    name: "type-aware promise checking",
    file: productionFile,
    code: "export function example() { Promise.resolve(1); }",
    rule: "@typescript-eslint/no-floating-promises",
    severity: 2,
  },
  {
    name: "conditional hooks",
    file: productionFile,
    code: 'import { useState } from "react"; export function Example({ enabled }: { enabled: boolean }) { if (enabled) { useState(0); } return null; }',
    rule: "react-hooks/rules-of-hooks",
    severity: 2,
  },
  {
    name: "hook checks remain enabled in stories",
    file: storyFile,
    code: 'import { useState } from "react"; export default { title: "Probe" }; export function Primary({ enabled }: { enabled: boolean }) { if (enabled) { useState(0); } return null; }',
    rule: "react-hooks/rules-of-hooks",
    severity: 2,
  },
  {
    name: "effect dependencies",
    file: productionFile,
    code: 'import { useEffect } from "react"; export function Example({ value }: { value: string }) { useEffect(() => { console.log(value); }, []); return null; }',
    rule: "react-hooks/exhaustive-deps",
    severity: 2,
  },
  {
    name: "image alternative text",
    file: productionFile,
    code: 'export function Example() { return <img src="example.png" />; }',
    rule: "jsx-a11y/alt-text",
    severity: 2,
  },
  {
    name: "button accessible names",
    file: productionFile,
    code: "export function Example() { return <button />; }",
    rule: "jsx-a11y/control-has-associated-label",
    severity: 2,
  },
  {
    name: "keyboard-accessible interactions",
    file: productionFile,
    code: "export function Example() { return <div onClick={() => undefined}>Click</div>; }",
    rule: "jsx-a11y/click-events-have-key-events",
    severity: 2,
  },
  {
    name: "import ordering",
    file: productionFile,
    code: 'import { useState } from "react";\nimport { readFile } from "node:fs";\nexport { useState, readFile };',
    rule: "simple-import-sort/imports",
    severity: 2,
  },
  {
    name: "Storybook story exports",
    file: storyFile,
    code: 'export default { title: "Probe" };',
    rule: "storybook/story-exports",
    severity: 2,
  },
  {
    name: "typed Node tooling",
    file: "tsup.config.ts",
    code: "export const directory = process.cwd();",
    rule: "no-undef",
    severity: 0,
  },
  {
    name: "JavaScript Node tooling",
    file: ".storybook/probe.mjs",
    code: "export const directory = process.cwd();",
    rule: "no-undef",
    severity: 0,
  },
];

for (const { name, file, code, rule, severity } of probes) {
  const [result] = await eslint.lintText(code, { filePath: file });
  assert.equal(
    result.fatalErrorCount,
    0,
    `${name}: ${JSON.stringify(result.messages)}`,
  );
  const messages = result.messages.filter((message) => message.ruleId === rule);
  if (severity === 0) {
    assert.equal(messages.length, 0, name);
  } else {
    assert.ok(
      messages.some((message) => message.severity === severity),
      `${name}: ${rule} must report severity ${severity}`,
    );
  }
}

console.log(
  `ESLint scopes, ignores, environments, and ${probes.length} rule probes passed.`,
);
