import { fileURLToPath } from "node:url";

import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import importPlugin from "eslint-plugin-import";
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import storybook from "eslint-plugin-storybook";
import globals from "globals";
import tseslint from "typescript-eslint";

const codeFiles = ["**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}"];
const typeScriptFiles = ["**/*.{ts,mts,cts,tsx}"];
const testFiles = [
  "**/*.{test,spec}.{js,jsx,ts,tsx}",
  "**/__tests__/**/*.{js,jsx,ts,tsx}",
  "**/vitest.setup.ts",
];
const storyFiles = ["**/*.{stories,story}.{js,jsx,mjs,cjs,ts,tsx}"];
const toolingFiles = [
  "scripts/**/*.{js,mjs,cjs,ts,mts,cts}",
  "*.{js,mjs,cjs,ts,mts,cts}",
  ".storybook/**/*.{js,mjs,cjs,ts,mts,cts}",
];

export default defineConfig([
  {
    name: "generated-files",
    ignores: [
      "**/node_modules/**",
      "**/.runtime/**",
      "dist/**",
      "docs/.vitepress/dist/**",
      "docs/.vitepress/cache/**",
      "storybook-static/**",
      "coverage/**",
      ".pnpm-store/**",
      ".vite/**",
    ],
  },
  { files: codeFiles, extends: [js.configs.recommended] },
  {
    name: "typed-typescript",
    files: typeScriptFiles,
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        project: "./tsconfig.eslint.json",
        tsconfigRootDir: fileURLToPath(new URL(".", import.meta.url)),
      },
    },
    rules: {
      "no-unused-vars": "off",
      // TypeScript handles value/type declaration merging (e.g. a const object
      // and its matching type alias); the base rule flags that pattern.
      "no-redeclare": "off",
      "@typescript-eslint/naming-convention": [
        "error",
        {
          selector: ["class", "enumMember", "interface"],
          format: ["PascalCase"],
        },
      ],
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          args: "all",
          argsIgnorePattern: "^_",
          caughtErrors: "all",
          caughtErrorsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],
    },
  },
  // Apply our hook rules after Storybook's preset so they remain enabled.
  ...storybook.configs["flat/recommended"],
  {
    name: "react-and-library-rules",
    files: codeFiles,
    extends: [
      react.configs.flat.recommended,
      react.configs.flat["jsx-runtime"],
      reactHooks.configs.flat.recommended,
      jsxA11y.flatConfigs.recommended,
    ],
    plugins: {
      "simple-import-sort": simpleImportSort,
      import: importPlugin,
    },
    settings: { react: { version: "detect" } },
    languageOptions: { globals: globals.browser },
    rules: {
      // --- GENERAL ---
      // TypeScript handles declaration merging; see the typed-typescript block.
      "no-redeclare": "off",
      "array-callback-return": "error",
      curly: "error",
      eqeqeq: ["error", "smart"],
      "getter-return": "error",
      "jsx-a11y/alt-text": "error",
      "no-bitwise": "error",
      "no-caller": "error",
      "no-debugger": "error",
      "no-eval": "error",
      "no-fallthrough": "error",
      "no-invalid-this": "error",
      "no-new-wrappers": "error",
      "no-redeclare": "error",
      "no-throw-literal": "error",
      "no-unused-labels": "error",
      "no-useless-computed-key": "error",
      "no-useless-escape": "error",
      "no-var": "error",
      "prefer-const": "warn",
      radix: "error",

      // --- REACT ---
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
      "react/jsx-no-target-blank": "error",
      "react/jsx-uses-react": "off",
      "react/jsx-uses-vars": "error",
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",

      // --- IMPORT SORT ---
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
      "import/first": "error",
      "import/newline-after-import": "error",
      "import/no-duplicates": "error",

      // --- COMPONENTS ---
      "react/no-array-index-key": "error",
      "react/display-name": "error",
      "react/no-danger": "error",
      "react/no-unused-prop-types": "error",
      "react/no-children-prop": "error",
      "react/jsx-no-useless-fragment": "error",
      "react/jsx-fragments": ["error", "syntax"],
      "react/jsx-max-depth": ["error", { max: 7 }],
      "react/jsx-no-leaked-render": "error",
      "react/destructuring-assignment": [
        "error",
        "always",
        { ignoreClassFields: true, destructureInSignature: "always" },
      ],
      "react/no-unstable-nested-components": "error",
      "jsx-a11y/control-has-associated-label": "error",
    },
  },
  {
    name: "node-tooling",
    files: toolingFiles,
    languageOptions: { globals: globals.node },
  },
  {
    name: "vitest-globals",
    files: testFiles,
    languageOptions: { globals: globals.vitest },
  },
  {
    name: "allow-let-in-tests-and-stories",
    files: [...testFiles, ...storyFiles],
    rules: { "prefer-const": "off" },
  },
  {
    // Last word on this rule: TypeScript itself handles value/type
    // declaration merging, and the base ESLint rule flags it.
    name: "typescript-declaration-merging",
    files: typeScriptFiles,
    rules: { "no-redeclare": "off" },
  },
]);
