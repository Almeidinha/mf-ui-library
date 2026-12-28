import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL("..", import.meta.url));
const componentsDir = path.join(project, "src", "components");

const INDEX_FILES = ["index.ts", "index.tsx"];

// Folder names that should be published under a different subpath.
const SUBPATH_ALIASES = {
  icon: "icons",
};

// Extra subpaths that don't map 1:1 to a top-level component folder.
const EXTRA_ENTRIES = {
  button: "src/components/molecules/button/index.tsx",
  // Per-size flag entries: importing one only bundles that sprite sheet.
  "flag-large": "src/components/flag/entries/flag-large.tsx",
  "flag-medium": "src/components/flag/entries/flag-medium.tsx",
  "flag-small": "src/components/flag/entries/flag-small.tsx",
};

function findIndexFile(directory) {
  for (const name of INDEX_FILES) {
    const file = path.join(directory, name);

    if (existsSync(file)) {
      return file;
    }
  }

  return null;
}

/**
 * Every public build entry, keyed by its subpath name.
 * Add a folder with an index file and it becomes an entry automatically.
 */
export function getEntries() {
  const entries = {
    index: "src/index.ts",
    foundation: "src/foundation/index.ts",
    hooks: "src/hooks/index.ts",
    theme: "src/theme/theme.ts",
  };

  const folders = readdirSync(componentsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  for (const folder of folders) {
    const indexFile = findIndexFile(path.join(componentsDir, folder));

    if (!indexFile) {
      continue;
    }

    const name = SUBPATH_ALIASES[folder] ?? folder;
    entries[name] = path.relative(project, indexFile);
  }

  return { ...entries, ...EXTRA_ENTRIES };
}

/** The `exports` map in package.json, derived from the build entries. */
export function getExports(entries = getEntries()) {
  const exports = {
    ".": {
      types: "./dist/index.d.ts",
      import: "./dist/index.mjs",
      require: "./dist/index.js",
    },
    "./package.json": "./package.json",
  };

  for (const name of Object.keys(entries).sort()) {
    if (name === "index") {
      continue;
    }

    exports[`./${name}`] = {
      // A single declaration bundle backs every subpath, so the dts build
      // doesn't repeat the whole type graph once per entry.
      types: "./dist/index.d.ts",
      import: `./dist/${name}.mjs`,
      require: `./dist/${name}.js`,
    };
  }

  return exports;
}

/** Entries that are safe to render on the server without a client directive. */
export const SERVER_SAFE_ENTRIES = new Set(["foundation", "icons"]);
