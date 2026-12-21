import { defineConfig } from "tsup";

import { getEntries } from "./scripts/entries.mjs";

export default defineConfig({
  // One entry per public subpath, discovered from the component folders.
  entry: getEntries(),
  format: ["esm", "cjs"],
  // One bundled declaration file keeps the dts build within the default Node
  // heap; every subpath's `types` resolves to it (see scripts/entries.mjs).
  dts: {
    entry: { index: "src/index.ts" },
  },
  tsconfig: "tsconfig.build.json",
  splitting: true,
  sourcemap: true,
  clean: true,
  external: ["react", "react-dom", "styled-components"],
});
