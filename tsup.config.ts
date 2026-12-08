import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    button: "src/components/molecules/button/index.tsx",
    select: "src/components/select/index.tsx",
    "date-picker": "src/components/date-picker/index.ts",
    chart: "src/components/chart/index.ts",
    "data-grid": "src/components/data-grid/index.ts",
    "data-table": "src/components/data-table/index.tsx",
    icons: "src/components/icon/index.tsx",
    hooks: "src/hooks/index.ts",
    foundation: "src/foundation/index.ts",
    theme: "src/theme/theme.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  tsconfig: "tsconfig.build.json",
  splitting: true,
  sourcemap: true,
  clean: true,
  external: ["react", "react-dom", "styled-components"],
});
