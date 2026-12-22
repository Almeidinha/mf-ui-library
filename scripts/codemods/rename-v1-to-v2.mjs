#!/usr/bin/env node
/**
 * Renames v1 Card/Checkbox imports, JSX tags and slot members to v2.
 *
 * Usage:
 *   node scripts/codemods/rename-v1-to-v2.mjs src/**\/*.tsx
 *   node scripts/codemods/rename-v1-to-v2.mjs src/**\/*.tsx --write
 *
 * Review the diff afterwards: slot ordering and controlled checkbox
 * state may need manual changes (see MIGRATION.md).
 */
import { readFileSync, writeFileSync } from "node:fs";

import ts from "typescript";

const RENAMES = {
  Card: {
    next: "CardV2",
    slots: new Set(["Section", "Controls", "HeadingAction", "AlertBanner"]),
  },
  Checkbox: { next: "CheckboxV2", slots: new Set() },
};

const args = process.argv.slice(2);
const write = args.includes("--write");
const files = args.filter((arg) => arg !== "--write");

if (files.length === 0) {
  console.error("Pass at least one file (optionally with --write).");
  process.exit(1);
}

let changedFiles = 0;

for (const file of files) {
  const source = readFileSync(file, "utf8");
  const scriptKind = file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sourceFile = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    scriptKind,
  );
  const edits = [];

  const rename = (node, text) => {
    edits.push({
      start: node.getStart(sourceFile),
      end: node.getEnd(),
      text,
    });
  };

  const visit = (node) => {
    if (ts.isImportSpecifier(node) || ts.isExportSpecifier(node)) {
      const imported = node.propertyName?.text ?? node.name.text;
      const config = RENAMES[imported];

      if (config) {
        rename(node.propertyName ?? node.name, config.next);
      }
    }

    if (
      ts.isJsxOpeningElement(node) ||
      ts.isJsxClosingElement(node) ||
      ts.isJsxSelfClosingElement(node)
    ) {
      const tag = node.tagName;

      if (ts.isIdentifier(tag) && RENAMES[tag.text]) {
        rename(tag, RENAMES[tag.text].next);
      }

      if (
        ts.isPropertyAccessExpression(tag) &&
        ts.isIdentifier(tag.expression) &&
        RENAMES[tag.expression.text]?.slots.has(tag.name.text)
      ) {
        rename(tag.expression, RENAMES[tag.expression.text].next);
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(sourceFile);

  if (edits.length === 0) {
    continue;
  }

  const unique = [
    ...new Map(
      edits.map((edit) => [`${edit.start}-${edit.end}`, edit]),
    ).values(),
  ].sort((a, b) => b.start - a.start);

  let next = source;
  for (const edit of unique) {
    next = next.slice(0, edit.start) + edit.text + next.slice(edit.end);
  }

  console.log(
    `${write ? "updated" : "would update"} ${file} (${unique.length} edits)`,
  );

  if (write) {
    writeFileSync(file, next);
    changedFiles += 1;
  }
}

if (!write) {
  console.log("Run again with --write to apply.");
} else {
  console.log(`Updated ${changedFiles} file(s).`);
}
