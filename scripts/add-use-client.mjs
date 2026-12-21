import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

// Public entry points that render hooks/browser APIs and must be treated as
// Client Components by React Server Component frameworks such as Next.js.
// `icons` and `foundation` are intentionally left out: they are pure and can
// render on the server.
const CLIENT_ENTRIES = [
  "index",
  "button",
  "select",
  "date-picker",
  "chart",
  "data-grid",
  "data-table",
  "hooks",
  "theme",
  "toast",
  "drawer",
  "modal",
  "table",
  "slider",
];

const DIRECTIVE = '"use client";';

const distDir = path.resolve("dist");
let updated = 0;

for (const entry of CLIENT_ENTRIES) {
  for (const extension of ["js", "mjs"]) {
    const file = path.join(distDir, `${entry}.${extension}`);

    if (!existsSync(file)) {
      continue;
    }

    const source = readFileSync(file, "utf8");

    if (
      source.startsWith('"use client"') ||
      source.startsWith("'use client'")
    ) {
      continue;
    }

    // Keep the directive on the same line as the first statement so the
    // existing source map line numbers stay valid.
    writeFileSync(file, `${DIRECTIVE}${source}`);
    updated += 1;
  }
}

console.log(`use client directive added to ${updated} entry files`);
