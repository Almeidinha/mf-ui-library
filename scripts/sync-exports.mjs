import { readFileSync, writeFileSync } from "node:fs";

import { getEntries, getExports } from "./entries.mjs";

const check = process.argv.includes("--check");
const packageJsonUrl = new URL("../package.json", import.meta.url);
const manifest = JSON.parse(readFileSync(packageJsonUrl, "utf8"));
const entries = getEntries();
const nextExports = getExports(entries);
const subpathCount = Object.keys(entries).length - 1;

if (check) {
  const current = JSON.stringify(manifest.exports);
  const next = JSON.stringify(nextExports);

  if (current !== next) {
    const currentPaths = new Set(Object.keys(manifest.exports ?? {}));
    const nextPaths = new Set(Object.keys(nextExports));
    const missing = [...nextPaths].filter((name) => !currentPaths.has(name));
    const stale = [...currentPaths].filter((name) => !nextPaths.has(name));

    if (missing.length > 0) {
      console.error(`Missing exports: ${missing.join(", ")}`);
    }

    if (stale.length > 0) {
      console.error(`Stale exports: ${stale.join(", ")}`);
    }

    console.error(
      "package.json exports are out of date. Run `pnpm sync:exports`.",
    );
    process.exit(1);
  }

  console.log(`package.json exports are in sync (${subpathCount} subpaths).`);
} else {
  manifest.exports = nextExports;
  writeFileSync(
    packageJsonUrl,
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );
  console.log(`Updated package.json exports (${subpathCount} subpaths).`);
}
